import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { corsPreflight, sendEmail } from "../_shared/email.ts";
import { randomPassword } from "../_shared/random.ts";

type ImportType = "teachers" | "students";

serve(async (req) => {
  const preflight = corsPreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_ROLE_KEY =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    Deno.env.get("SERVICE_ROLE_KEY");

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    return new Response(JSON.stringify({ error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  try {
    const body = await req.json();
    const type: ImportType = body.type;
    const rows: any[] = body.rows ?? [];

    if (!type || (type !== "teachers" && type !== "students") || !Array.isArray(rows)) {
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build a map of existing users by email (batched)
    const usersByEmail = new Map<string, string>();
    let page = 1;
    const perPage = 2000;

    while (true) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
      if (error) throw error;
      for (const u of data.users ?? []) {
        const email = (u.email ?? "").toLowerCase();
        if (email) usersByEmail.set(email, u.id);
      }
      if (!data.users || data.users.length < perPage) break;
      page += 1;
      // guard
      if (page > 20) break;
    }

    const result = { success: 0, failed: 0, errors: [] as string[] };
    const appUrl = Deno.env.get("APP_URL") ?? "";

    for (const row of rows) {
      try {
        if (type === "teachers") {
          const email = String(row.email ?? "").trim().toLowerCase();
          if (!email) throw new Error("Missing email");

          const first_name = String(row.first_name ?? "").trim();
          const last_name = String(row.last_name ?? "").trim();
          const subject = row.subject ?? null;

          let userId = usersByEmail.get(email) ?? null;
          let password: string | null = null;
          let isNew = false;

          if (!userId) {
            password = randomPassword();
            const { data: created, error: crErr } = await supabaseAdmin.auth.admin.createUser({
              email,
              password,
              email_confirm: true,
              user_metadata: { first_name: first_name || null, last_name: last_name || null },
            });
            if (crErr) throw crErr;
            userId = created.user?.id ?? null;
            if (!userId) throw new Error("User creation failed");
            usersByEmail.set(email, userId);
            isNew = true;
          }

          // Ensure profile role + name
          await supabaseAdmin.from("profiles")
            .update({ role: "teacher", first_name: first_name || null, last_name: last_name || null })
            .eq("user_id", userId);

          // Upsert teacher record
          const { error: tErr } = await supabaseAdmin.from("teachers").upsert({
            email,
            first_name: first_name || "",
            last_name: last_name || "",
            subject,
            user_id: userId,
          }, { onConflict: "email" });
          if (tErr) throw tErr;

          if (isNew && password) {
            await sendEmail({
              to: email,
              subject: "Accès plateforme RDV parents-professeurs",
              html: `
                <p>Bonjour ${first_name} ${last_name},</p>
                <p>Votre compte professeur a été créé.</p>
                <p><b>Email</b> : ${email}<br/><b>Mot de passe temporaire</b> : ${password}</p>
                ${appUrl ? `<p>Connexion : <a href="${appUrl}/auth">${appUrl}/auth</a></p>` : ""}
                <p>Pour votre sécurité, changez votre mot de passe après connexion.</p>
              `,
            });
          }

          result.success++;
        } else {
          const first_name = String(row.first_name ?? "").trim();
          const last_name = String(row.last_name ?? "").trim();
          const klass = String(row.class ?? "").trim();
          const parent_email = String(row.parent_email ?? "").trim().toLowerCase();

          if (!first_name || !last_name || !klass || !parent_email) {
            throw new Error("Missing required fields (first_name,last_name,class,parent_email)");
          }

          let parentUserId = usersByEmail.get(parent_email) ?? null;
          let password: string | null = null;
          let isNew = false;

          if (!parentUserId) {
            password = randomPassword();
            const { data: created, error: crErr } = await supabaseAdmin.auth.admin.createUser({
              email: parent_email,
              password,
              email_confirm: true,
            });
            if (crErr) throw crErr;
            parentUserId = created.user?.id ?? null;
            if (!parentUserId) throw new Error("Parent user creation failed");
            usersByEmail.set(parent_email, parentUserId);
            isNew = true;
          }

          await supabaseAdmin.from("profiles").update({ role: "parent" }).eq("user_id", parentUserId);

          const { error: sErr } = await supabaseAdmin.from("students").insert({
            first_name,
            last_name,
            class: klass,
            parent_user_id: parentUserId,
          });
          if (sErr) throw sErr;

          if (isNew && password) {
            await sendEmail({
              to: parent_email,
              subject: "Accès plateforme RDV parents-professeurs",
              html: `
                <p>Bonjour,</p>
                <p>Votre compte parent a été créé.</p>
                <p><b>Email</b> : ${parent_email}<br/><b>Mot de passe temporaire</b> : ${password}</p>
                ${appUrl ? `<p>Connexion : <a href="${appUrl}/auth">${appUrl}/auth</a></p>` : ""}
                <p>Pour votre sécurité, changez votre mot de passe après connexion.</p>
              `,
            });
          }

          result.success++;
        }
      } catch (e) {
        result.failed++;
        result.errors.push(String((e as any)?.message ?? e));
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: String((e as any)?.message ?? e) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

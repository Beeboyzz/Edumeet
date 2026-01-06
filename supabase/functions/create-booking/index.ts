import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { corsPreflight, sendEmail } from "../_shared/email.ts";
import { randomSlug } from "../_shared/random.ts";

function jitsiLink(): string {
  const room = `rdv-${randomSlug(20)}`;
  return `https://meet.jit.si/${room}`;
}

serve(async (req) => {
  const preflight = corsPreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_ANON_PUBLIC_KEY");

  if (!SUPABASE_URL || !ANON_KEY) {
    return new Response(JSON.stringify({ error: "Missing SUPABASE_URL or SUPABASE_ANON_KEY" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });

  try {
    const body = await req.json();
    const time_slot_id = body.time_slot_id as string;
    const student_id = body.student_id as string;

    if (!time_slot_id || !student_id) {
      return new Response(JSON.stringify({ error: "Missing time_slot_id or student_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Identify caller (parent)
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const parentEmail = (userData.user.email ?? "").toLowerCase();

    // 1) Atomic booking creation (DB-side)
    const { data: bookingId, error: rpcErr } = await supabase.rpc("create_booking", {
      p_time_slot_id: time_slot_id,
      p_student_id: student_id,
    });

    if (rpcErr) {
      return new Response(JSON.stringify({ error: rpcErr.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2) Create visio link (MVP: Jitsi). Replace later by Meet/Teams provider.
    const link = jitsiLink();
    await supabase.from("bookings").update({ visio_link: link }).eq("id", bookingId);

    // 3) Fetch booking details for email (teacher/student/campaign/timeslot)
    const { data: booking, error: bErr } = await supabase
      .from("bookings")
      .select("id, visio_link, status, time_slots(start_time,end_time), teachers(email,first_name,last_name,subject), students(first_name,last_name,class), campaigns(name)")
      .eq("id", bookingId)
      .single();

    if (!bErr && booking) {
      const teacherEmail = booking.teachers?.email;
      const start = booking.time_slots?.start_time;

      const subject = "Confirmation de votre RDV parents-professeurs";
      const when = start
        ? new Date(start).toLocaleString("fr-FR", { timeZone: "Europe/Paris" })
        : "";

      const html = `
        <p>Votre rendez-vous est confirmé.</p>
        <p><b>Date</b> : ${when}</p>
        <p><b>Professeur</b> : ${booking.teachers?.first_name ?? ""} ${booking.teachers?.last_name ?? ""} (${booking.teachers?.subject ?? ""})</p>
        <p><b>Élève</b> : ${booking.students?.first_name ?? ""} ${booking.students?.last_name ?? ""} (${booking.students?.class ?? ""})</p>
        <p><a href="${booking.visio_link ?? link}">Rejoindre la visio</a></p>
        <p>Campagne : ${booking.campaigns?.name ?? ""}</p>
      `;

      if (parentEmail) await sendEmail({ to: parentEmail, subject, html });
      if (teacherEmail) await sendEmail({ to: teacherEmail, subject: "[Prof] " + subject, html });
    }

    return new Response(JSON.stringify({ booking_id: bookingId, visio_link: link }), {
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

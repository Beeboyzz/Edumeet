import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type Teacher = { id: string; first_name: string; last_name: string; email: string };
type BookingRow = {
  id: string;
  visio_link: string | null;
  status: string;
  time_slots: { start_time: string; end_time: string } | null;
  students: { first_name: string; last_name: string; class: string } | null;
  campaigns: { name: string } | null;
};

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  const load = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const { data: t, error: tErr } = await supabase
        .from("teachers")
        .select("id,first_name,last_name,email")
        .eq("user_id", user.id)
        .maybeSingle();
      if (tErr) throw tErr;

      if (!t) {
        toast.error("Aucun profil professeur associé à ce compte.");
        setTeacher(null);
        setBookings([]);
        return;
      }
      setTeacher(t);

      const { data: b, error: bErr } = await supabase
        .from("bookings")
        .select("id,visio_link,status, time_slots(start_time,end_time), students(first_name,last_name,class), campaigns(name)")
        .eq("teacher_id", t.id)
        .eq("status", "confirmed")
        .order("created_at", { ascending: false })
        .limit(50);

      if (bErr) throw bErr;
      setBookings((b as any) ?? []);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Erreur de chargement");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">Dashboard Professeur</h1>
                <p className="text-muted-foreground">
                  {teacher ? `${teacher.first_name} ${teacher.last_name}` : "—"}
                </p>
              </div>
              <Button variant="outline" onClick={load} disabled={loadingData}>
                Rafraîchir
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Mes RDV (confirmés)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {bookings.length === 0 ? (
                  <p className="text-muted-foreground">Aucun RDV.</p>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((b) => {
                      const start = b.time_slots?.start_time
                        ? new Date(b.time_slots.start_time).toLocaleString("fr-FR", { timeZone: "Europe/Paris" })
                        : "";
                      const end = b.time_slots?.end_time
                        ? new Date(b.time_slots.end_time).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris" })
                        : "";
                      return (
                        <div key={b.id} className="rounded-lg border p-4 flex items-center justify-between gap-4">
                          <div>
                            <div className="font-medium">{start} → {end}</div>
                            <div className="text-sm text-muted-foreground">
                              {b.students ? `${b.students.first_name} ${b.students.last_name} (${b.students.class})` : ""} — {b.campaigns?.name ?? ""}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {b.visio_link ? (
                              <Button asChild>
                                <a href={b.visio_link} target="_blank" rel="noreferrer">Rejoindre</a>
                              </Button>
                            ) : (
                              <Button disabled variant="secondary">Lien indisponible</Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

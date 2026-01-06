import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

type Campaign = { id: string; name: string; status: string };
type Teacher = { id: string; first_name: string; last_name: string; subject: string | null };
type Student = { id: string; first_name: string; last_name: string; class: string };
type Slot = { id: string; start_time: string; end_time: string; is_available: boolean };

export default function Booking() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [loadingData, setLoadingData] = useState(false);
  const [booking, setBooking] = useState<{ booking_id: string; visio_link: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  const slotLabel = (s: Slot) => {
    const start = new Date(s.start_time).toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
    const end = new Date(s.end_time).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris" });
    return `${start} → ${end}`;
  };

  const load = async () => {
    setLoadingData(true);
    try {
      const { data: c, error: cErr } = await supabase
        .from("campaigns")
        .select("id,name,status")
        .eq("status", "active")
        .order("start_date", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (cErr) throw cErr;
      setCampaign(c ?? null);

      const { data: t, error: tErr } = await supabase
        .from("teachers")
        .select("id,first_name,last_name,subject")
        .order("last_name", { ascending: true });
      if (tErr) throw tErr;
      setTeachers(t ?? []);

      const { data: s, error: sErr } = await supabase
        .from("students")
        .select("id,first_name,last_name,class")
        .eq("parent_user_id", user?.id ?? "");
      if (sErr) throw sErr;
      setStudents(s ?? []);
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

  useEffect(() => {
    const fetchSlots = async () => {
      if (!campaign?.id || !selectedTeacherId) {
        setSlots([]);
        return;
      }
      const { data, error } = await supabase
        .from("time_slots")
        .select("id,start_time,end_time,is_available")
        .eq("campaign_id", campaign.id)
        .eq("teacher_id", selectedTeacherId)
        .eq("is_available", true)
        .order("start_time", { ascending: true })
        .limit(50);
      if (error) {
        toast.error(error.message);
        return;
      }
      setSlots(data ?? []);
    };
    fetchSlots();
  }, [campaign?.id, selectedTeacherId]);

  const canBook = useMemo(() => {
    return Boolean(campaign?.id && selectedTeacherId && selectedStudentId && selectedSlotId);
  }, [campaign?.id, selectedTeacherId, selectedStudentId, selectedSlotId]);

  const handleBook = async () => {
    if (!canBook) return;
    try {
      const { data, error } = await supabase.functions.invoke("create-booking", {
        body: { time_slot_id: selectedSlotId, student_id: selectedStudentId },
      });
      if (error) throw error;
      setBooking(data);
      toast.success("RDV confirmé (email envoyé si configuré)");
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Impossible de réserver");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Réserver un RDV</h1>
              <p className="text-muted-foreground">
                Campagne active : {campaign?.name ?? "Aucune campagne active"}
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Sélection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Élève</Label>
                  <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingData ? "Chargement..." : "Choisir un élève"} />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.first_name} {s.last_name} ({s.class})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Professeur</Label>
                  <Select value={selectedTeacherId} onValueChange={(v) => { setSelectedTeacherId(v); setSelectedSlotId(""); setBooking(null); }}>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingData ? "Chargement..." : "Choisir un professeur"} />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.first_name} {t.last_name}{t.subject ? ` — ${t.subject}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Créneau</Label>
                  <Select value={selectedSlotId} onValueChange={(v) => { setSelectedSlotId(v); setBooking(null); }}>
                    <SelectTrigger>
                      <SelectValue placeholder={!selectedTeacherId ? "Choisir un prof d'abord" : (slots.length ? "Choisir un créneau" : "Aucun créneau dispo")} />
                    </SelectTrigger>
                    <SelectContent>
                      {slots.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {slotLabel(s)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button disabled={!canBook} onClick={handleBook}>
                  Confirmer la réservation
                </Button>

                {booking?.visio_link && (
                  <div className="rounded-lg border p-4">
                    <p className="font-medium">Lien visio</p>
                    <a className="text-primary underline" href={booking.visio_link} target="_blank" rel="noreferrer">
                      {booking.visio_link}
                    </a>
                    <p className="text-sm text-muted-foreground mt-2">
                      Un email est envoyé si RESEND_API_KEY est configuré côté Supabase.
                    </p>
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

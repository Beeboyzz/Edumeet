import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Calendar, Users, GraduationCap, BookOpen, TrendingUp, Download } from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
}

interface Stats {
  totalTeachers: number;
  totalStudents: number;
  totalBookings: number;
  totalSlots: number;
  availableSlots: number;
  cancelledBookings: number;
}

export default function Statistics() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('all');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
    fetchStats();
  }, []);

  useEffect(() => {
    fetchStats();
  }, [selectedCampaign]);

  const fetchCampaigns = async () => {
    try {
      const { data } = await supabase
        .from('campaigns')
        .select('id, name')
        .order('created_at', { ascending: false });
      
      setCampaigns(data || []);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      // Fetch teachers count
      const { count: teachersCount } = await supabase
        .from('teachers')
        .select('*', { count: 'exact', head: true });

      // Fetch students count
      const { count: studentsCount } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true });

      // Fetch bookings
      let bookingsQuery = supabase.from('bookings').select('*', { count: 'exact', head: true });
      if (selectedCampaign !== 'all') {
        bookingsQuery = bookingsQuery.eq('campaign_id', selectedCampaign);
      }
      const { count: bookingsCount } = await bookingsQuery;

      // Fetch cancelled bookings
      let cancelledQuery = supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'cancelled');
      if (selectedCampaign !== 'all') {
        cancelledQuery = cancelledQuery.eq('campaign_id', selectedCampaign);
      }
      const { count: cancelledCount } = await cancelledQuery;

      // Fetch time slots
      let slotsQuery = supabase.from('time_slots').select('*', { count: 'exact', head: true });
      if (selectedCampaign !== 'all') {
        slotsQuery = slotsQuery.eq('campaign_id', selectedCampaign);
      }
      const { count: slotsCount } = await slotsQuery;

      // Fetch available slots
      let availableSlotsQuery = supabase.from('time_slots').select('*', { count: 'exact', head: true }).eq('is_available', true);
      if (selectedCampaign !== 'all') {
        availableSlotsQuery = availableSlotsQuery.eq('campaign_id', selectedCampaign);
      }
      const { count: availableCount } = await availableSlotsQuery;

      setStats({
        totalTeachers: teachersCount || 0,
        totalStudents: studentsCount || 0,
        totalBookings: bookingsCount || 0,
        totalSlots: slotsCount || 0,
        availableSlots: availableCount || 0,
        cancelledBookings: cancelledCount || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportBookings = async () => {
    try {
      let query = supabase
        .from('bookings')
        .select(`
          id,
          status,
          created_at,
          visio_link,
          time_slots!inner(start_time, end_time),
          teachers!inner(first_name, last_name, email, subject),
          students!inner(first_name, last_name, class)
        `);

      if (selectedCampaign !== 'all') {
        query = query.eq('campaign_id', selectedCampaign);
      }

      const { data, error } = await query;

      if (error) throw error;

      if (!data || data.length === 0) {
        return;
      }

      // Create CSV content
      const headers = ['ID', 'Statut', 'Date création', 'Professeur', 'Email Prof', 'Matière', 'Élève', 'Classe', 'Date RDV', 'Heure', 'Lien visio'];
      const rows = data.map(booking => [
        booking.id,
        booking.status,
        new Date(booking.created_at).toLocaleDateString('fr-FR'),
        `${booking.teachers.first_name} ${booking.teachers.last_name}`,
        booking.teachers.email,
        booking.teachers.subject || '',
        `${booking.students.first_name} ${booking.students.last_name}`,
        booking.students.class,
        new Date(booking.time_slots.start_time).toLocaleDateString('fr-FR'),
        new Date(booking.time_slots.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        booking.visio_link || '',
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `export_rdv_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting bookings:', error);
    }
  };

  const occupancyRate = stats && stats.totalSlots > 0 
    ? Math.round(((stats.totalSlots - stats.availableSlots) / stats.totalSlots) * 100)
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Statistiques</h2>
        <div className="flex items-center gap-4">
          <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Sélectionner une campagne" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les campagnes</SelectItem>
              {campaigns.map((campaign) => (
                <SelectItem key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportBookings}>
            <Download className="h-4 w-4 mr-2" />
            Exporter les RDV
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Professeurs</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTeachers}</div>
              <p className="text-xs text-muted-foreground">inscrits sur la plateforme</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Élèves</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">enregistrés</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rendez-vous</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">
                dont {stats.cancelledBookings} annulés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux d'occupation</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{occupancyRate}%</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalSlots - stats.availableSlots} / {stats.totalSlots} créneaux
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Créneaux disponibles
            </CardTitle>
            <CardDescription>
              Répartition des créneaux par statut
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Créneaux réservés</span>
                  <span className="font-medium">{stats.totalSlots - stats.availableSlots}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all" 
                    style={{ width: `${occupancyRate}%` }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Créneaux disponibles</span>
                  <span className="font-medium">{stats.availableSlots}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Résumé des réservations
            </CardTitle>
            <CardDescription>
              Vue d'ensemble des rendez-vous
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg">
                  <span className="text-sm font-medium">Confirmés</span>
                  <span className="font-bold text-green-600">
                    {stats.totalBookings - stats.cancelledBookings}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg">
                  <span className="text-sm font-medium">Annulés</span>
                  <span className="font-bold text-destructive">{stats.cancelledBookings}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm font-medium">Total</span>
                  <span className="font-bold">{stats.totalBookings}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

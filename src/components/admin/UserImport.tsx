import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Upload, FileText, Users, GraduationCap, Download, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

interface ParsedRow {
  data: Record<string, string>;
  valid: boolean;
  error?: string;
}

export default function UserImport() {
  const [activeImport, setActiveImport] = useState<'teachers' | 'students'>('teachers');
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const teacherFields = ['email', 'first_name', 'last_name', 'subject'];
  const studentFields = ['first_name', 'last_name', 'class', 'parent_email'];

  const parseCSV = (content: string): ParsedRow[] => {
    const lines = content.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const requiredFields = activeImport === 'teachers' ? teacherFields : studentFields;

    const rows: ParsedRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      const data: Record<string, string> = {};
      
      headers.forEach((header, index) => {
        data[header] = values[index] || '';
      });

      const missingFields = requiredFields.filter(field => !data[field]);
      
      if (missingFields.length > 0) {
        rows.push({
          data,
          valid: false,
          error: `Champs manquants: ${missingFields.join(', ')}`,
        });
      } else {
        rows.push({ data, valid: true });
      }
    }

    return rows;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Veuillez sélectionner un fichier CSV');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const parsed = parseCSV(content);
      setParsedData(parsed);
      setImportResult(null);
      
      if (parsed.length === 0) {
        toast.error('Le fichier CSV est vide ou mal formaté');
      } else {
        toast.success(`${parsed.length} lignes chargées`);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    const validRows = parsedData.filter(row => row.valid);
    if (validRows.length === 0) {
      toast.error('Aucune ligne valide à importer');
      return;
    }

    setImporting(true);

    try {
      const payload = {
        type: activeImport,
        rows: validRows.map(r => r.data),
      };

      const { data, error } = await supabase.functions.invoke('admin-import-users', {
        body: payload,
      });

      if (error) throw error;

      setImportResult(data);
      if (data?.success) toast.success(`${data.success} enregistrements importés`);
      if (data?.failed) toast.error(`${data.failed} erreurs lors de l'import`);
    } catch (error: any) {
      console.error('Import error:', error);
      toast.error(error?.message ?? "Erreur lors de l'import");
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = (type: 'teachers' | 'students') => {
    let content: string;
    let filename: string;

    if (type === 'teachers') {
      content = 'email,first_name,last_name,subject\nprof1@ecole.fr,Jean,Martin,Mathématiques\nprof2@ecole.fr,Marie,Dupont,Français';
      filename = 'modele_professeurs.csv';
    } else {
      content = 'first_name,last_name,class,parent_email\nThomas,Martin,6A,parent1@email.com\nEmma,Dupont,6B,parent2@email.com';
      filename = 'modele_eleves.csv';
    }

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    setParsedData([]);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Import CSV</h2>
      </div>

      <Tabs value={activeImport} onValueChange={(v) => { setActiveImport(v as 'teachers' | 'students'); clearData(); }}>
        <TabsList className="mb-6">
          <TabsTrigger value="teachers" className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Professeurs
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Élèves
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teachers">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Importer des professeurs
              </CardTitle>
              <CardDescription>
                Importez une liste de professeurs à partir d'un fichier CSV. 
                Colonnes requises: email, first_name, last_name, subject
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={() => downloadTemplate('teachers')}>
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger le modèle
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Sélectionner un fichier
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Importer des élèves
              </CardTitle>
              <CardDescription>
                Importez une liste d'élèves à partir d'un fichier CSV.
                Colonnes requises: first_name, last_name, class, parent_email
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={() => downloadTemplate('students')}>
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger le modèle
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Sélectionner un fichier
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {parsedData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Aperçu des données ({parsedData.length} lignes)
            </CardTitle>
            <CardDescription>
              {parsedData.filter(r => r.valid).length} lignes valides, {parsedData.filter(r => !r.valid).length} avec erreurs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">État</TableHead>
                    {(activeImport === 'teachers' ? teacherFields : studentFields).map((field) => (
                      <TableHead key={field}>{field}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.slice(0, 10).map((row, index) => (
                    <TableRow key={index} className={row.valid ? '' : 'bg-destructive/10'}>
                      <TableCell>
                        {row.valid ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-destructive" />
                        )}
                      </TableCell>
                      {(activeImport === 'teachers' ? teacherFields : studentFields).map((field) => (
                        <TableCell key={field}>{row.data[field] || '-'}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {parsedData.length > 10 && (
              <p className="text-sm text-muted-foreground mt-2">
                ... et {parsedData.length - 10} autres lignes
              </p>
            )}
            <div className="flex items-center gap-4 mt-6">
              <Button onClick={handleImport} disabled={importing || parsedData.filter(r => r.valid).length === 0}>
                {importing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Import en cours...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Importer {parsedData.filter(r => r.valid).length} lignes
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={clearData}>
                Annuler
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {importResult && (
        <Card className={importResult.failed > 0 ? 'border-destructive/50' : 'border-green-500/50'}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {importResult.failed === 0 ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-destructive" />
              )}
              Résultat de l'import
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-4 bg-green-500/10 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{importResult.success}</p>
                <p className="text-sm text-muted-foreground">Succès</p>
              </div>
              <div className="p-4 bg-destructive/10 rounded-lg">
                <p className="text-2xl font-bold text-destructive">{importResult.failed}</p>
                <p className="text-sm text-muted-foreground">Erreurs</p>
              </div>
            </div>
            {importResult.errors.length > 0 && (
              <div className="space-y-1">
                <p className="font-medium text-sm">Détails des erreurs:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {importResult.errors.slice(0, 5).map((error, index) => (
                    <li key={index} className="text-destructive">• {error}</li>
                  ))}
                  {importResult.errors.length > 5 && (
                    <li>... et {importResult.errors.length - 5} autres erreurs</li>
                  )}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

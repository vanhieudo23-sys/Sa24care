import React, { useState, useRef } from 'react';
import { base44 } from '@/utils/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Plus, Upload, Loader2, CheckCircle, XCircle, Eye, Calendar,
  FileText, Sparkles, AlertTriangle, User, Clock
} from 'lucide-react';
import { format, eachDayOfInterval, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import OrphanedPrestationsPanel from '@/components/admin/OrphanedPrestationsPanel';

const TYPE_CONFIG = {
  C:   { label: 'Congé',        icon: '🏖️', color: 'bg-blue-100 text-blue-800 border-blue-300',   dot: 'bg-blue-500' },
  M:   { label: 'Maladie',      icon: '🤒', color: 'bg-red-100 text-red-800 border-red-300',       dot: 'bg-red-500' },
  A:   { label: 'Accident',     icon: '🚑', color: 'bg-orange-100 text-orange-800 border-orange-300', dot: 'bg-orange-500' },
  Mat: { label: 'Maternité',    icon: '🤰', color: 'bg-pink-100 text-pink-800 border-pink-300',    dot: 'bg-pink-500' },
  V:   { label: 'Vacances',     icon: '☀️', color: 'bg-green-100 text-green-800 border-green-300', dot: 'bg-green-500' },
  D:   { label: 'Déménagement', icon: '📦', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', dot: 'bg-yellow-500' },
  Mi:  { label: 'Militaire',    icon: '🪖', color: 'bg-slate-100 text-slate-800 border-slate-300', dot: 'bg-slate-500' },
  I:   { label: 'Indisponibilité', icon: '⛔', color: 'bg-gray-100 text-gray-800 border-gray-300', dot: 'bg-gray-500' },
};

function daysBetween(start: string, end: string) {
  try {
    return eachDayOfInterval({ start: parseISO(start), end: parseISO(end) }).length;
  } catch { return 0; }
}

export default function AbsenceAdminPanel({ selectedMonth }: { selectedMonth: string }) {
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [adminComment, setAdminComment] = useState('');
  const [recentlyApproved, setRecentlyApproved] = useState<any>(null);
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [form, setForm] = useState({
    employee_id: '', type: 'M', start_date: '', end_date: '',
    reason: '', is_full_day: true, salary_impact: 'none', document_url: '',
  });
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);

  const { data: employees = [] } = useQuery({
    queryKey: ['employees-active'],
    queryFn: () => base44.entities.Employee.filter({ status: 'active' }),
  });

  const { data: absences = [] } = useQuery({
    queryKey: ['absence-requests-admin', selectedMonth],
    queryFn: () => base44.entities.AbsenceRequest.list('-created_date', 500),
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const emp = employees.find((e: any) => e.id === data.employee_id);
      const created = await base44.entities.AbsenceRequest.create({
        ...data,
        employee_name: emp?.full_name || '',
        status: 'approved',
        reviewed_by_name: 'Admin',
        reviewed_date: new Date().toISOString(),
      });
      const days = eachDayOfInterval({ start: parseISO(data.start_date), end: parseISO(data.end_date) });
      await Promise.all(days.map((d) =>
        base44.entities.Availability.create({
          employee_id: data.employee_id,
          employee_name: emp?.full_name || '',
          date: format(d, 'yyyy-MM-dd'),
          is_full_day: data.is_full_day,
          reason: data.reason,
          type: data.type,
        })
      ));
      setRecentlyApproved(created);
      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['absence-requests-admin']);
      queryClient.invalidateQueries(['availabilities']);
      setShowCreateDialog(false);
      setForm({ employee_id: '', type: 'M', start_date: '', end_date: '', reason: '', is_full_day: true, salary_impact: 'none', document_url: '' });
      toast.success('Absence enregistrée et planification mise à jour');
    },
    onError: (e: any) => toast.error('Erreur: ' + e.message),
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status, comment }: { id: string; status: string; comment: string }) => {
      const req = absences.find((r: any) => r.id === id);
      await base44.entities.AbsenceRequest.update(id, {
        status,
        admin_comment: comment,
        reviewed_by_name: 'Admin',
        reviewed_date: new Date().toISOString(),
      });
      if (status === 'approved' && req) {
        const days = eachDayOfInterval({ start: parseISO(req.start_date), end: parseISO(req.end_date) });
        const emp = employees.find((e: any) => e.id === req.employee_id);
        await Promise.all(days.map((d) =>
          base44.entities.Availability.create({
            employee_id: req.employee_id,
            employee_name: emp?.full_name || req.employee_name || '',
            date: format(d, 'yyyy-MM-dd'),
            is_full_day: req.is_full_day !== false,
            reason: req.reason,
            type: req.type,
          })
        ));
        setRecentlyApproved(req);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['absence-requests-admin']);
      queryClient.invalidateQueries(['availabilities']);
      setShowReviewDialog(false);
      setSelectedRequest(null);
      setAdminComment('');
      toast.success('Demande traitée');
    },
    onError: (e: any) => toast.error('Erreur: ' + e.message),
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm((f) => ({ ...f, document_url: file_url }));
      toast.success('Document uploadé');
      setExtracting(true);
      try {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `Analyse ce certificat médical / justificatif d'absence et extrait: date_debut (format YYYY-MM-DD), date_fin (format YYYY-MM-DD), type_absence (maladie/accident/maternité/congé/vacances/autre), raison (courte description). Si une information est absente, mets null.`,
          file_urls: [file_url],
          response_json_schema: {
            type: 'object',
            properties: {
              date_debut: { type: 'string' },
              date_fin: { type: 'string' },
              type_absence: { type: 'string' },
              raison: { type: 'string' },
            },
          },
        });
        const typeMap: Record<string, string> = { maladie: 'M', accident: 'A', maternité: 'Mat', maternite: 'Mat', congé: 'C', conge: 'C', vacances: 'V' };
        const detectedType = typeMap[(result.type_absence || '').toLowerCase()] || form.type;
        setForm((f) => ({
          ...f,
          start_date: result.date_debut || f.start_date,
          end_date: result.date_fin || f.end_date,
          type: detectedType,
          reason: result.raison || f.reason,
        }));
        toast.success('✨ Données extraites automatiquement');
      } catch {
        toast.info('Document uploadé — veuillez remplir les dates manuellement');
      } finally {
        setExtracting(false);
      }
    } catch (err: any) {
      toast.error('Erreur upload: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const filtered = absences.filter((r: any) => {
    if (filterEmployee !== 'all' && r.employee_id !== filterEmployee) return false;
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    return true;
  });

  const pending = filtered.filter((r: any) => r.status === 'pending');
  const processed = filtered.filter((r: any) => r.status !== 'pending');

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          <Select value={filterEmployee} onValueChange={setFilterEmployee}>
            <SelectTrigger className="w-44 h-8 text-xs">
              <SelectValue placeholder="Tous les employés" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les employés</SelectItem>
              {employees.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.full_name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous statuts</SelectItem>
              <SelectItem value="pending">En attente</SelectItem>
              <SelectItem value="approved">Approuvées</SelectItem>
              <SelectItem value="rejected">Refusées</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="bg-blue-600 hover:bg-blue-700 h-8 text-xs gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Saisir une absence
        </Button>
      </div>

      {/* Orphaned prestations */}
      {recentlyApproved && (
        <div className="border border-orange-200 rounded-xl p-3 bg-orange-50">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-semibold text-orange-800">Vérifier les prestations concernées</span>
            <button onClick={() => setRecentlyApproved(null)} className="ml-auto text-xs text-slate-400 underline">Fermer</button>
          </div>
          <OrphanedPrestationsPanel absenceRequest={recentlyApproved} />
        </div>
      )}

      {/* Pending */}
      {pending.length > 0 && (
        <div>
          <p className="text-xs font-bold text-yellow-700 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> En attente ({pending.length})
          </p>
          <div className="space-y-2">
            {pending.map((r: any) => (
              <AbsenceRow key={r.id} req={r} onReview={() => { setSelectedRequest(r); setAdminComment(''); setShowReviewDialog(true); }} />
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {processed.length > 0 && (
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Historique ({processed.length})</p>
          <div className="space-y-2">
            {processed.map((r: any) => (
              <AbsenceRow key={r.id} req={r} />
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-10 text-slate-400 text-sm">Aucune absence enregistrée</div>
      )}

      {/* Create dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" /> Saisir une absence
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Upload */}
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center">
              <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileUpload} />
              {form.document_url ? (
                <div className="flex items-center gap-2 justify-center text-green-700 text-sm">
                  <FileText className="w-4 h-4" />
                  <span>Document joint</span>
                  {extracting && <><Loader2 className="w-3 h-3 animate-spin" /><span className="text-xs text-blue-600">Extraction IA...</span></>}
                </div>
              ) : (
                <div>
                  <Upload className="w-6 h-6 mx-auto mb-1 text-slate-400" />
                  <p className="text-xs text-slate-500 mb-2">Certificat médical, photo, PDF</p>
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="text-xs h-7">
                    {uploading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Sparkles className="w-3 h-3 mr-1" />}
                    Uploader & extraire auto
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label className="text-xs">Employé *</Label>
                <Select value={form.employee_id} onValueChange={(v) => setForm((f) => ({ ...f, employee_id: v }))}>
                  <SelectTrigger className="h-9 text-sm mt-1">
                    <SelectValue placeholder="Choisir..." />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.full_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Type *</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger className="h-9 text-sm mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TYPE_CONFIG).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.icon} {v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Impact salaire</Label>
                <Select value={form.salary_impact} onValueChange={(v) => setForm((f) => ({ ...f, salary_impact: v }))}>
                  <SelectTrigger className="h-9 text-sm mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun</SelectItem>
                    <SelectItem value="deduct_days">Déduire les jours</SelectItem>
                    <SelectItem value="full_pay">Salaire maintenu</SelectItem>
                  </SelectContent>
                }
                </Select>
              </div>
              <div>
                <Label className="text-xs">Date début *</Label>
                <Input type="date" value={form.start_date} onChange={e => setForm((f) => ({ ...f, start_date: e.target.value }))} className="h-9 text-sm mt-1" />
              </div>
              <div>
                <Label className="text-xs">Date fin *</Label>
                <Input type="date" value={form.end_date} onChange={e => setForm((f) => ({ ...f, end_date: e.target.value }))} className="h-9 text-sm mt-1" />
              </div>
              <div className="col-span-2">
                <Label className="text-xs">Raison / Remarques</Label>
                <Textarea value={form.reason} onChange={e => setForm((f) => ({ ...f, reason: e.target.value }))} rows={2} className="text-sm mt-1" placeholder="Description..." />
              </div>
            </div>

            {form.start_date && form.end_date && (
              <div className="bg-blue-50 rounded-lg p-2 text-xs text-blue-700 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                {daysBetween(form.start_date, form.end_date)} jour(s) d'absence
                {form.salary_impact === 'deduct_days' && ' • Sera déduit du salaire'}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">Annuler</Button>
              <Button
                onClick={() => createMutation.mutate(form)}
                disabled={!form.employee_id || !form.start_date || !form.end_date || createMutation.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4 mr-1" /> Enregistrer</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Review dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Examiner la demande</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-500" />
                  <span className="font-semibold">{selectedRequest.employee_name}</span>
                  <Badge className={`text-xs border ${TYPE_CONFIG[selectedRequest.type]?.color}`}> {TYPE_CONFIG[selectedRequest.type]?.icon} {TYPE_CONFIG[selectedRequest.type]?.label}</Badge>
                </div>
                <p className="text-sm text-slate-600">
                  📅 {format(parseISO(selectedRequest.start_date), 'd MMM yyyy', { locale: fr })} → {format(parseISO(selectedRequest.end_date), 'd MMM yyyy', { locale: fr })}
                  <span className="ml-2 text-slate-400">({daysBetween(selectedRequest.start_date, selectedRequest.end_date)} j.)</span>
                </p>
                {selectedRequest.reason && <p className="text-xs text-slate-500 italic">"{selectedRequest.reason}"</p>}
                {selectedRequest.document_url && (
                  <a href={selectedRequest.document_url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 flex items-center gap-1 underline">
                    <FileText className="w-3 h-3" /> Voir le justificatif
                  </a>
                )}
              </div>
              <div>
                <Label className="text-xs">Commentaire (optionnel)</Label>
                <Textarea value={adminComment} onChange={e => setAdminComment(e.target.value)} rows={2} className="mt-1 text-sm" />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => reviewMutation.mutate({ id: selectedRequest.id, status: 'approved', comment: adminComment })}
                  disabled={reviewMutation.isPending}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-1" /> Approuver
                </Button>
                <Button
                  onClick={() => reviewMutation.mutate({ id: selectedRequest.id, status: 'rejected', comment: adminComment })}
                  disabled={reviewMutation.isPending}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                >
                  <XCircle className="w-4 h-4 mr-1" /> Refuser
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AbsenceRow({ req, onReview }: { req: any; onReview?: () => void }) {
  const cfg = TYPE_CONFIG[req.type] || TYPE_CONFIG.I;
  const statusColor = req.status === 'approved' ? 'text-green-700 bg-green-50' : req.status === 'rejected' ? 'text-red-700 bg-red-50' : 'text-yellow-700 bg-yellow-50';
  const statusLabel = { pending: 'En attente', approved: 'Approuvée', rejected: 'Refusée' }[req.status];

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 bg-white rounded-xl border border-slate-100 shadow-sm">
      <div className={`w-2 h-8 rounded-full ${cfg.dot} shrink-0`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm text-slate-800 truncate">{req.employee_name}</span>
          <Badge className={`text-[10px] border px-1.5 py-0 ${cfg.color}`}>{cfg.icon} {cfg.label}</Badge>
          <span className={`text-[10px] rounded-full px-2 py-0.5 font-medium ${statusColor}`}>{statusLabel}</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          {format(parseISO(req.start_date), 'd MMM', { locale: fr })} → {format(parseISO(req.end_date), 'd MMM yyyy', { locale: fr })}
          <span className="ml-1.5 text-slate-400">({daysBetween(req.start_date, req.end_date)} j.)</span>
          {req.salary_impact && req.salary_impact !== 'none' && (
            <span className="ml-2 text-orange-600">💰 {req.salary_impact === 'deduct_days' ? 'Déduit' : 'Maintenu'}</span>
          )}
        </p>
      </div>
      {req.document_url && (
        <a href={req.document_url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-600">
          <FileText className="w-4 h-4" />
        </a>
      )}
      {onReview && req.status === 'pending' && (
        <Button size="sm" variant="outline" onClick={onReview} className="h-7 text-xs px-2">
          <Eye className="w-3.5 h-3.5 mr-1" /> Examiner
        </Button>
      )}
    </div>
  );
}

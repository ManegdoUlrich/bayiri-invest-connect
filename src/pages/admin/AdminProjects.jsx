import { useState, useEffect } from "react";
import { projectsApi } from "@/api/projects";
import { usersApi } from "@/api/users";
import { partnersApi } from "@/api/partners";
import { Plus, Search, Edit, Trash2, PenLine, CheckCircle, ChevronRight, FileText, CreditCard, BarChart3, Inbox, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { STATUS_LABELS, ADMIN_STATUS_GROUPS, pipelineFor, normalizeStatus } from "@/lib/projectStatus";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Phase 1 : de la demande à l'engagement (contrat, paiement)
const COMMERCIAL_VALUES = ADMIN_STATUS_GROUPS.filter(g => ["Démarrage", "Construction", "Achat immobilier", "Engagement"].includes(g.label)).flatMap(g => g.items).concat("reunion_cadrage");
// Phase 2 : suivi post-signature
const REPORTING_VALUES  = ["reporting", "termine"];

const statusLabels = STATUS_LABELS;

const statusColors = {
  brouillon:        "bg-muted text-muted-foreground border-border",
  soumis:           "bg-blue-100 text-blue-700 border-blue-200",
  accepte:          "bg-indigo-100 text-indigo-700 border-indigo-200",
  prise_de_contact: "bg-violet-100 text-violet-700 border-violet-200",
  dossier_besoins:  "bg-sky-100 text-sky-700 border-sky-200",
  choix_partenaire: "bg-teal-100 text-teal-700 border-teal-200",
  negociation:      "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
  reunion_cadrage:  "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
  contrat:          "bg-purple-100 text-purple-700 border-purple-200",
  paiement:         "bg-amber-100 text-amber-700 border-amber-200",
  reporting:        "bg-cyan-100 text-cyan-700 border-cyan-200",
  en_attente:       "bg-yellow-100 text-yellow-700 border-yellow-200",
  en_cours:         "bg-green-100 text-green-700 border-green-200",
  pause:            "bg-orange-100 text-orange-700 border-orange-200",
  termine:          "bg-emerald-100 text-emerald-700 border-emerald-200",
  annule:           "bg-red-100 text-red-700 border-red-200",
};

const subLabels = {
  mensuel_engagement: "Mensuel engagement",
  mensuel_sans_engagement: "Mensuel flexible",
  forfait: "Forfait",
};

const emptyForm = {
  title: "", description: "", type: "construction", status: "soumis", clientId: "", agentId: "",
  country: "", city: "", budget: "", startDate: "", endDate: "", progress: 0,
  amountPaid: "", adminNotes: "", tags: [],
};

const stepsFor = (type) => pipelineFor(type).map(s => ({ value: s.status, short: s.label }));

function PipelineStepper({ status, pipeline }) {
  const idx = pipeline.findIndex(s => s.value === normalizeStatus(status));
  if (idx < 0) return null;
  return (
    <div className="flex items-center gap-0">
      {pipeline.map((step, i) => {
        const done   = i < idx;
        const active = i === idx;
        return (
          <div key={step.value} className="flex items-center">
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap
              ${active ? "bg-primary text-primary-foreground" : done ? "bg-primary/15 text-primary" : "bg-muted/50 text-muted-foreground"}`}>
              {done && <CheckCircle className="w-3 h-3 shrink-0" />}
              {step.short}
            </div>
            {i < pipeline.length - 1 && (
              <ChevronRight className={`w-3 h-3 shrink-0 ${done ? "text-primary/50" : "text-muted-foreground/30"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ProjectTable({ projects, onEdit, onRemove, onRequestSignature }) {
  return (
    <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="text-left p-4 font-medium">Projet</th>
              <th className="text-left p-4 font-medium">Client</th>
              <th className="text-left p-4 font-medium">Agent</th>
              <th className="text-left p-4 font-medium">Statut / Avancement</th>
              <th className="text-left p-4 font-medium">Budget</th>
              <th className="text-right p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Aucun projet dans cette catégorie</td></tr>
            )}
            {projects.map(p => {
              const pipeline = stepsFor(p.type);
              return (
                <tr key={p.id} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                  <td className="p-4">
                    <p className="font-semibold">{p.title}</p>
                    <p className="text-muted-foreground text-xs">{p.city}{p.country ? `, ${p.country}` : ""}</p>
                    {p.tags?.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {p.tags.map(t => <span key={t} className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">{t}</span>)}
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-muted-foreground">{p.client?.fullName || p.client?.email || "—"}</td>
                  <td className="p-4 text-muted-foreground">{p.agent?.fullName || p.agent?.email || "Non assigné"}</td>
                  <td className="p-4 min-w-[260px]">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusColors[p.status] || statusColors.brouillon}`}>
                        {statusLabels[p.status] || p.status}
                      </span>
                      {p.subscriptionType && <span className="text-xs text-muted-foreground">{subLabels[p.subscriptionType]}</span>}
                    </div>
                    <div className="overflow-x-auto max-w-[420px]"><PipelineStepper status={p.status} pipeline={pipeline} /></div>
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{p.budget ? `${p.budget.toLocaleString("fr-FR")} €` : "—"}</p>
                    {p.amountPaid > 0 && <p className="text-xs text-green-600 mt-0.5">Perçu : {p.amountPaid.toLocaleString("fr-FR")} €</p>}
                    {p.adminNotes && <p className="text-xs text-orange-600 mt-0.5 max-w-[180px] truncate" title={p.adminNotes}>📌 {p.adminNotes}</p>}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {p.status === "contrat" && (!p.signatureStatus || p.signatureStatus === "non_demande") && (
                        <Button variant="ghost" size="sm" className="text-xs gap-1 text-primary" onClick={() => onRequestSignature(p)}>
                          <PenLine className="w-3.5 h-3.5" /> Signer
                        </Button>
                      )}
                      {p.signatureStatus === "signe" && (
                        <span className="text-green-600 flex items-center gap-1 text-xs mr-1">
                          <CheckCircle className="w-4 h-4" /> Signé
                        </span>
                      )}
                      <Link to={`/projects/${p.id}`} title="Ouvrir le dossier (rendez-vous, besoins, partenaires)">
                        <Button variant="ghost" size="sm" className="text-xs gap-1"><FolderOpen className="w-3.5 h-3.5" />Dossier</Button>
                      </Link>
                      <Button variant="ghost" size="icon" onClick={() => onEdit(p)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => onRemove(p.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const TABS = [
  { id: "pipeline",   label: "Demandes et dossiers", icon: Inbox,     desc: "De la demande au paiement" },
  { id: "reporting",  label: "Reporting",           icon: BarChart3,  desc: "Projets en cours de reporting ou terminés" },
  { id: "autres",     label: "Autres",              icon: FileText,   desc: "Brouillons, en attente, en cours, annulés" },
];

export default function AdminProjects() {
  const [projects, setProjects]   = useState([]);
  const [users, setUsers]         = useState([]);
  const [partners, setPartners]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [activeTab, setActiveTab] = useState("pipeline");
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState(emptyForm);
  const [editId, setEditId]       = useState(null);
  const [saving, setSaving]       = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [p, u, pa] = await Promise.all([projectsApi.list(), usersApi.list(), partnersApi.list({ specialty: "btp" }).catch(() => [])]);
        setProjects(p);
        setUsers(u);
        setPartners(pa);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const clients = users.filter(u => u.role === "client");
  const agents  = users.filter(u => u.role === "agent");

  const openNew  = () => { setForm(emptyForm); setEditId(null); setSaveError(""); setShowForm(true); };
  const openEdit = (p) => {
    setForm({ ...emptyForm, ...p, budget: p.budget?.toString() || "", amountPaid: p.amountPaid?.toString() || "", tags: p.tags || [], adminNotes: p.adminNotes || "" });
    setEditId(p.id);
    setSaveError("");
    setShowForm(true);
  };

  const save = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const data = {
        ...form,
        budget:     form.budget     ? parseFloat(form.budget)     : undefined,
        amountPaid: form.amountPaid ? parseFloat(form.amountPaid) : undefined,
        progress:   parseInt(form.progress) || 0,
      };
      if (editId) {
        await projectsApi.update(editId, data);
        setProjects(prev => prev.map(p => p.id === editId ? { ...p, ...data } : p));
      } else {
        const created = await projectsApi.create(data);
        setProjects(prev => [created, ...prev]);
      }
      setShowForm(false);
    } catch (err) {
      setSaveError(err?.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Supprimer ce projet ?")) return;
    await projectsApi.delete(id);
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const requestSignature = async (project) => {
    await projectsApi.update(project.id, { signatureStatus: "en_attente" });
    setProjects(prev => prev.map(p => p.id === project.id ? { ...p, signatureStatus: "en_attente" } : p));
  };

  const searchFilter = (p) => !search
    || p.title?.toLowerCase().includes(search.toLowerCase())
    || p.client?.email?.toLowerCase().includes(search.toLowerCase())
    || p.client?.fullName?.toLowerCase().includes(search.toLowerCase());

  const pipelineProjects  = projects.filter(p => COMMERCIAL_VALUES.includes(p.status) && searchFilter(p));
  const reportingProjects = projects.filter(p => REPORTING_VALUES.includes(p.status)  && searchFilter(p));
  const autresProjects    = projects.filter(p => !COMMERCIAL_VALUES.includes(p.status) && !REPORTING_VALUES.includes(p.status) && searchFilter(p));

  const counts = { pipeline: pipelineProjects.length, reporting: reportingProjects.length, autres: autresProjects.length };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-heading font-bold">Gestion des projets</h1>
        <Button onClick={openNew}><Plus className="w-4 h-4 mr-2" />Nouveau projet</Button>
      </div>

      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Rechercher un projet ou client..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
      </div>

      {/* Onglets */}
      <div className="border-b border-border/50">
        <div className="flex gap-1">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu de l'onglet actif */}
      {activeTab === "pipeline" && (
        <div className="space-y-4">
          {/* Parcours construction */}
          <div className="bg-card rounded-xl border border-border/50 p-4">
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Parcours construction</p>
            <div className="flex items-center gap-0 flex-wrap gap-y-1">
              {pipelineFor("construction").map((step, idx, arr) => (
                <div key={step.status} className="flex items-center">
                  <span className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">{step.label}</span>
                  {idx < arr.length - 1 && <ChevronRight className="w-3 h-3 text-muted-foreground/40" />}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Planifier un rendez-vous fait passer la demande en « Prise de contact ». Le choix du partenaire fait passer en « Plans et devis », et la validation des trois documents en « Contrat ».</p>
          </div>
          <ProjectTable projects={pipelineProjects} onEdit={openEdit} onRemove={remove} onRequestSignature={requestSignature} />
        </div>
      )}

      {activeTab === "reporting" && (
        <div className="space-y-4">
          {/* Stats rapides */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card rounded-xl border border-border/50 p-4">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-4 h-4 text-purple-500" />
                <p className="text-xs text-muted-foreground font-medium">Contrats signés</p>
              </div>
              <p className="text-2xl font-bold">{projects.filter(p => p.signatureStatus === "signe").length}</p>
            </div>
            <div className="bg-card rounded-xl border border-border/50 p-4">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-4 h-4 text-amber-500" />
                <p className="text-xs text-muted-foreground font-medium">Paiements reçus (total)</p>
              </div>
              <p className="text-2xl font-bold">
                {projects.reduce((sum, p) => sum + (p.amountPaid || 0), 0).toLocaleString("fr-FR")} €
              </p>
            </div>
            <div className="bg-card rounded-xl border border-border/50 p-4">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="w-4 h-4 text-cyan-500" />
                <p className="text-xs text-muted-foreground font-medium">En reporting</p>
              </div>
              <p className="text-2xl font-bold">{projects.filter(p => p.status === "reporting").length}</p>
            </div>
          </div>
          <ProjectTable projects={reportingProjects} onEdit={openEdit} onRemove={remove} onRequestSignature={requestSignature} />
        </div>
      )}

      {activeTab === "autres" && (
        <ProjectTable projects={autresProjects} onEdit={openEdit} onRemove={remove} onRequestSignature={requestSignature} />
      )}

      {/* Formulaire modal */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!saving) { setShowForm(open); setSaveError(""); } }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editId ? "Modifier le projet" : "Nouveau projet"}</DialogTitle>
          </DialogHeader>

          {editId && (
            <div className="bg-muted/30 rounded-lg p-3 overflow-x-auto">
              <p className="text-xs text-muted-foreground mb-1.5">Avancement du dossier</p>
              <PipelineStepper status={form.status} pipeline={stepsFor(form.type)} />
            </div>
          )}

          <div className="space-y-4">
            <div><Label>Titre</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} /></div>

            <div className="grid grid-cols-2 gap-4">
              <div><Label>Formule</Label>
                <Select value={form.subscriptionType || "none"} onValueChange={v => setForm(p => ({ ...p, subscriptionType: v === "none" ? null : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">À définir</SelectItem>
                    <SelectItem value="forfait">Forfait</SelectItem>
                    <SelectItem value="mensuel_engagement">Mensuel avec engagement</SelectItem>
                    <SelectItem value="mensuel_sans_engagement">Mensuel sans engagement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Paiement</Label>
                <Select value={form.paymentMethod || "none"} onValueChange={v => setForm(p => ({ ...p, paymentMethod: v === "none" ? null : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">À définir</SelectItem>
                    <SelectItem value="carte">Carte bancaire</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div><Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="construction">Construction</SelectItem>
                    <SelectItem value="achat_immobilier">Achat immobilier</SelectItem>
                    <SelectItem value="terrain">Terrain</SelectItem>
                    <SelectItem value="commerce">Commerce</SelectItem>
                    <SelectItem value="representation">Représentation</SelectItem>
                    <SelectItem value="logistique">Logistique</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Statut</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ADMIN_STATUS_GROUPS.map(g => (
                      <SelectGroup key={g.label}>
                        <SelectLabel className="text-[11px] uppercase tracking-wide text-muted-foreground">{g.label}</SelectLabel>
                        {g.items.map(v => <SelectItem key={v} value={v}>{STATUS_LABELS[v]}</SelectItem>)}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div><Label>Client</Label>
                <Select value={form.clientId} onValueChange={v => setForm(p => ({ ...p, clientId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>{clients.map(c => <SelectItem key={c.id} value={c.id}>{c.fullName || c.email}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Agent</Label>
                <Select value={form.agentId} onValueChange={v => setForm(p => ({ ...p, agentId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>{agents.map(a => <SelectItem key={a.id} value={a.id}>{a.fullName || a.email}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            {form.type === "construction" && editId && (
              <div><Label>Entreprise partenaire</Label>
                <Select value={form.partnerId || "none"} onValueChange={v => setForm(p => ({ ...p, partnerId: v === "none" ? null : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune (le client choisira)</SelectItem>
                    {partners.map(pa => <SelectItem key={pa.id} value={pa.id}>{pa.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">À changer seulement si la négociation avec l'entreprise actuelle échoue. Les plans et devis déjà échangés restent dans l'historique.</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div><Label>Pays</Label><Input value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} /></div>
              <div><Label>Ville</Label><Input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} /></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div><Label>Budget (€)</Label><Input type="number" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))} /></div>
              <div><Label>Progression (%)</Label><Input type="number" min="0" max="100" value={form.progress} onChange={e => setForm(p => ({ ...p, progress: e.target.value }))} /></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div><Label>Date début</Label><Input type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} /></div>
              <div><Label>Date fin</Label><Input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} /></div>
            </div>

            <div className="border-t border-border/50 pt-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Suivi financier & interne</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Montant perçu (€)</Label>
                  <Input type="number" placeholder="0" value={form.amountPaid} onChange={e => setForm(p => ({ ...p, amountPaid: e.target.value }))} />
                </div>
                <div>
                  <Label>Tags <span className="text-muted-foreground font-normal">(séparés par virgule)</span></Label>
                  <Input placeholder="urgent, vip" value={form.tags?.join(", ") || ""} onChange={e => setForm(p => ({ ...p, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) }))} />
                </div>
              </div>
              <div>
                <Label>Notes internes <span className="text-muted-foreground font-normal">(non visibles par le client)</span></Label>
                <Textarea rows={3} placeholder="Observations, points de vigilance..." value={form.adminNotes} onChange={e => setForm(p => ({ ...p, adminNotes: e.target.value }))} />
              </div>
            </div>

            {saveError && (
              <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{saveError}</p>
            )}

            <Button onClick={save} disabled={saving || !form.title || !form.clientId} className="w-full">
              {saving ? "Enregistrement..." : editId ? "Mettre à jour" : "Créer le projet"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

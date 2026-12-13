import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { projectsApi } from "@/api/projects";
import { partnersApi } from "@/api/partners";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CalendarClock, ClipboardList, Users, Check, X, MapPin, ArrowRight, Building2 } from "lucide-react";
import { pipelineFor, normalizeStatus, statusLabel } from "@/lib/projectStatus";

const fmt = (d) => new Date(d).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const fmtDay = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const MEETING_STATUS = {
  prevu:    { label: "Prévu",    cls: "bg-amber-50 text-amber-800 border border-amber-200" },
  effectue: { label: "Effectué", cls: "bg-emerald-50 text-emerald-800 border border-emerald-200" },
  annule:   { label: "Annulé",   cls: "bg-[#F0EFEB] text-[#5A5A54]" },
};

function Section({ icon: Icon, title, hint, children, action }) {
  return (
    <section className="rounded-2xl border border-[#EAEAE6] bg-white">
      <header className="flex items-start gap-3 px-5 py-4 border-b border-[#F0EFEB]">
        <Icon className="w-5 h-5 mt-0.5 text-[#3A3A36] shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{title}</h3>
          {hint && <p className="text-xs text-[#5A5A54] mt-0.5">{hint}</p>}
        </div>
        {action}
      </header>
      <div className="p-5 space-y-4">{children}</div>
    </section>
  );
}

/* ---------- Rendez-vous ---------- */
function Meetings({ project, canManage, reload }) {
  const { toast } = useToast();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const meetings = project.meetings || [];

  const save = async () => {
    if (!form.when) return;
    setBusy(true);
    try {
      await projectsApi.addMeeting(project.id, {
        scheduledAt: new Date(form.when).toISOString(),
        durationMin: Number(form.duration) || 45,
        location: form.location, note: form.note,
      });
      setForm(null);
      toast({ title: "Rendez-vous planifié, le client est prévenu" });
      await reload();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  const setStatus = async (m, status) => {
    try { await projectsApi.updateMeeting(project.id, m.id, { status }); await reload(); }
    catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
  };

  return (
    <Section icon={CalendarClock} title="Rendez-vous"
      hint="Prise de contact et points d'étape avec l'équipe Bayiri. Horaires affichés à votre heure locale."
      action={canManage && !form && <Button size="sm" onClick={() => setForm({ when: "", duration: "45", location: "", note: "" })}>Planifier</Button>}>
      {form && (
        <div className="rounded-xl bg-[#F7F6F2] p-4 space-y-3">
          <div className="grid sm:grid-cols-[1fr_110px] gap-3">
            <div><Label>Date et heure</Label><Input type="datetime-local" className="mt-1 bg-white" value={form.when} onChange={e => setForm(f => ({ ...f, when: e.target.value }))} /></div>
            <div><Label>Durée (min)</Label><Input inputMode="numeric" className="mt-1 bg-white" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} /></div>
          </div>
          <div><Label>Lien visio, téléphone ou adresse</Label><Input className="mt-1 bg-white" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="https://meet.google.com/… ou +226 …" /></div>
          <div><Label>Objet (visible par le client)</Label><Textarea rows={2} className="mt-1 bg-white" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Comprendre votre projet, votre budget et vos délais" /></div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setForm(null)}>Annuler</Button>
            <Button size="sm" disabled={busy || !form.when} onClick={save}>{busy ? "Envoi…" : "Planifier et prévenir le client"}</Button>
          </div>
        </div>
      )}
      {meetings.length === 0 && !form && (
        <p className="text-sm text-[#5A5A54]">
          {canManage ? "Aucun rendez-vous. Planifiez la prise de contact avec le client." : "L'équipe Bayiri vous proposera bientôt un premier rendez-vous."}
        </p>
      )}
      {meetings.map(m => (
        <div key={m.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-[#EAEAE6] px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold first-letter:uppercase ${m.status === "annule" ? "line-through text-[#5A5A54]" : ""}`}>{fmt(m.scheduledAt)}</p>
            <p className="text-xs text-[#5A5A54]">{m.durationMin} min</p>
            {m.location && (
              /^https?:\/\//.test(m.location)
                ? <a href={m.location} target="_blank" rel="noreferrer" className="text-xs underline underline-offset-2 break-all">{m.location}</a>
                : <p className="text-xs text-[#3A3A36] flex items-center gap-1"><MapPin className="w-3 h-3" />{m.location}</p>
            )}
            {m.note && <p className="text-sm mt-1.5 whitespace-pre-wrap">{m.note}</p>}
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${MEETING_STATUS[m.status].cls}`}>{MEETING_STATUS[m.status].label}</span>
          {canManage && m.status === "prevu" && (
            <div className="flex gap-1 w-full sm:w-auto">
              <Button size="sm" variant="outline" onClick={() => setStatus(m, "effectue")}><Check className="w-3.5 h-3.5 mr-1" />Effectué</Button>
              <Button size="sm" variant="ghost" onClick={() => setStatus(m, "annule")}><X className="w-3.5 h-3.5 mr-1" />Annuler</Button>
            </div>
          )}
        </div>
      ))}
    </Section>
  );
}

/* ---------- Dossier de besoins ---------- */
const BRIEF_TEMPLATE = `Terrain : surface, localisation, situation foncière (titre foncier, attestation…)
Programme : type de bâtiment, niveaux, nombre de pièces, finitions souhaitées
Budget : enveloppe totale et rythme de financement
Délais : date de démarrage et de livraison souhaitées
Contraintes : accès au terrain, disponibilité du client, exigences particulières
Points à faire préciser par l'entreprise : `;
function NeedsBrief({ project, canManage, reload }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(project.needsBrief || "");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await projectsApi.update(project.id, { needsBrief: text });
      setEditing(false);
      toast({ title: "Dossier de besoins enregistré" });
      await reload();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  return (
    <Section icon={ClipboardList} title="Dossier de besoins"
      hint={`Synthèse du rendez-vous rédigée par Bayiri : c'est le cahier des charges du projet. Il n'est attribué à aucune entreprise à l'avance : il est transmis automatiquement à celle que le client choisit, pour qu'elle prépare plans, devis et échéancier.${project.needsBriefUpdatedAt ? ` Mis à jour le ${fmtDay(project.needsBriefUpdatedAt)}.` : ""}`}
      action={canManage && !editing && <Button size="sm" variant="outline" onClick={() => { setText(project.needsBrief || ""); setEditing(true); }}>{project.needsBrief ? "Modifier" : "Rédiger"}</Button>}>
      {editing ? (
        <div className="space-y-3">
          {!text.trim() && (
            <Button size="sm" variant="outline" onClick={() => setText(BRIEF_TEMPLATE)}>Partir du modèle</Button>
          )}
          <Textarea rows={12} value={text} onChange={e => setText(e.target.value)} className="text-sm leading-relaxed"
            placeholder={"Terrain : 500 m², titre foncier, Ouaga 2000\nProgramme : villa R+1, 4 chambres, 2 salons\nBudget : 80 000 €, versé en 4 tranches\nDélais : livraison souhaitée fin 2027\nContraintes : client à l'étranger, visites en visio"} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Annuler</Button>
            <Button size="sm" disabled={busy} onClick={save}>{busy ? "Enregistrement…" : "Enregistrer"}</Button>
          </div>
        </div>
      ) : project.needsBrief ? (
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.needsBrief}</p>
      ) : (
        <p className="text-sm text-[#5A5A54]">{canManage ? "Pas encore rédigé." : "Votre dossier sera rédigé après le premier rendez-vous."}</p>
      )}
    </Section>
  );
}

/* ---------- Présélection et choix du partenaire ---------- */
function Partners({ project, user, reload }) {
  const { toast } = useToast();
  const isAdmin = user?.role === "admin";
  const isClient = user?.role === "client" && project.clientId === user.id;
  const shortlist = (project.shortlist || []).filter(s => s.partner?.active !== false);
  const [editing, setEditing] = useState(false);
  const [all, setAll] = useState([]);
  const [draft, setDraft] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(null);

  useEffect(() => {
    if (!editing) return;
    partnersApi.list({ specialty: "btp" }).then(setAll).catch(() => setAll([]));
    setDraft(Object.fromEntries((project.shortlist || []).map(s => [s.partnerId, s.note || ""])));
  }, [editing, project.shortlist]);

  const saveShortlist = async () => {
    setBusy(true);
    try {
      await projectsApi.setShortlist(project.id, Object.entries(draft).map(([partnerId, note]) => ({ partnerId, note })));
      setEditing(false);
      toast({ title: "Sélection enregistrée" });
      await reload();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  const choose = async (partnerId) => {
    setBusy(true);
    try {
      await partnersApi.selectForProject(project.id, partnerId);
      toast({ title: "Partenaire choisi. Il va vous proposer plans, devis et échéancier." });
      setConfirming(null);
      await reload();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  const canChoose = isClient && normalizeStatus(project.status) === "choix_partenaire" && !project.partnerId;

  return (
    <Section icon={Users} title="Entreprises proposées"
      hint={project.partner ? `Partenaire retenu : ${project.partner.name}` : "Bayiri sélectionne 2 ou 3 entreprises adaptées à votre dossier, vous choisissez."}
      action={isAdmin && !editing && <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Gérer la sélection</Button>}>
      {editing && (
        <div className="space-y-2">
          {all.length === 0 && <p className="text-sm text-[#5A5A54]">Aucune entreprise BTP active. Ajoutez-en dans Admin › Partenaires.</p>}
          {all.map(p => {
            const on = p.id in draft;
            return (
              <div key={p.id} className={`rounded-xl border px-4 py-3 ${on ? "border-[#111110]" : "border-[#EAEAE6]"}`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={on} onChange={() => setDraft(d => { const n = { ...d }; if (on) delete n[p.id]; else n[p.id] = ""; return n; })} />
                  <span className="text-sm font-medium">{p.name}</span>
                  {p.city && <span className="text-xs text-[#5A5A54]">{p.city}</span>}
                </label>
                {on && <Input className="mt-2 text-sm" value={draft[p.id]} onChange={e => setDraft(d => ({ ...d, [p.id]: e.target.value }))} placeholder="Pourquoi la recommander pour ce projet (visible par le client)" />}
              </div>
            );
          })}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Annuler</Button>
            <Button size="sm" disabled={busy} onClick={saveShortlist}>Enregistrer la sélection</Button>
          </div>
        </div>
      )}

      {!editing && shortlist.length === 0 && (
        <p className="text-sm text-[#5A5A54]">{isAdmin ? "Aucune entreprise présélectionnée." : "Bayiri prépare votre sélection d'entreprises."}</p>
      )}

      {!editing && shortlist.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-3">
          {shortlist.map(({ partner, note }) => {
            const chosen = project.partnerId === partner.id;
            return (
              <div key={partner.id} className={`rounded-xl border p-4 flex flex-col gap-2 ${chosen ? "border-[#111110]" : "border-[#EAEAE6]"}`}>
                <div className="flex items-center gap-3">
                  {partner.photoUrl
                    ? <img src={partner.photoUrl} alt="" className="w-11 h-11 rounded-xl object-cover" />
                    : <div className="w-11 h-11 rounded-xl bg-[#F0EFEB] flex items-center justify-center"><Building2 className="w-5 h-5 text-[#3A3A36]" /></div>}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{partner.name}</p>
                    {partner.city && <p className="text-xs text-[#5A5A54]">{partner.city}</p>}
                  </div>
                  {chosen && <span className="ml-auto text-[11px] font-semibold px-2 py-1 rounded-full bg-[#111110] text-white">Retenu</span>}
                </div>
                {note && <p className="text-sm text-[#3A3A36]"><span className="text-[#5A5A54]">Pourquoi Bayiri la propose : </span>{note}</p>}
                {partner.description && <p className="text-xs text-[#5A5A54] line-clamp-3">{partner.description}</p>}
                <div className="flex gap-2 mt-auto pt-1">
                  <Link to={`/partners/${partner.id}`}><Button size="sm" variant="outline">Réalisations</Button></Link>
                  {canChoose && confirming !== partner.id && <Button size="sm" className="flex-1" onClick={() => setConfirming(partner.id)}>Choisir</Button>}
                  {canChoose && confirming === partner.id && (
                    <>
                      <Button size="sm" className="flex-1" disabled={busy} onClick={() => choose(partner.id)}>Confirmer</Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirming(null)}>Annuler</Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {canChoose && shortlist.length > 0 && !editing && (
        <p className="text-xs text-[#5A5A54]">Une fois l'entreprise choisie, elle reçoit votre dossier de besoins et vous propose plans, devis et échéancier.</p>
      )}
    </Section>
  );
}

/* ---------- Pilotage de l'étape (équipe Bayiri) ---------- */
export function StepControl({ project, reload, compact }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const steps = pipelineFor(project.type);
  const idx = steps.findIndex(s => s.status === normalizeStatus(project.status));
  const next = idx >= 0 ? steps[idx + 1] : steps[0];
  if (!next) return null;

  // Ne pas ouvrir le choix sans sélection, ni passer en négociation sans partenaire
  const blocked =
    (next.status === "choix_partenaire" && !(project.shortlist || []).length) ? "Présélectionnez d'abord des entreprises." :
    (next.status === "negociation" && !project.partnerId) ? "Le client doit d'abord choisir son partenaire." : null;

  const go = async () => {
    setBusy(true);
    try { await projectsApi.update(project.id, { status: next.status }); toast({ title: `Étape : ${next.label}. Le client est prévenu.` }); await reload(); }
    catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  return (
    <div className={`flex flex-wrap items-center gap-3 ${compact ? "border-t border-[#EAEAE6] pt-4" : "rounded-2xl border border-dashed border-[#C9C9C2] px-5 py-4"}`}>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-[#5A5A54]">Étape actuelle : <span className="font-semibold text-[#0A0A0A]">{statusLabel(normalizeStatus(project.status))}</span></p>
        {blocked && <p className="text-xs text-[#5A5A54] mt-0.5">{blocked}</p>}
      </div>
      <Button size="sm" disabled={busy || !!blocked} onClick={go}>Passer à « {next.label} »<ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Button>
    </div>
  );
}

export default function JourneyPanel({ project, user, reload }) {
  const isAdmin = user?.role === "admin";
  const canManage = isAdmin || (user?.role === "agent" && project.agentId === user.id);
  const showPartners = project.type === "construction";
  return (
    <div className="space-y-5">
      {showPartners && normalizeStatus(project.status) === "choix_partenaire" && (
        <Partners project={project} user={user} reload={reload} />
      )}
      <Meetings project={project} canManage={canManage} reload={reload} />
      <NeedsBrief project={project} canManage={canManage} reload={reload} />
      {showPartners && normalizeStatus(project.status) !== "choix_partenaire" && (isAdmin || (project.shortlist || []).length > 0) && (
        <Partners project={project} user={user} reload={reload} />
      )}
    </div>
  );
}

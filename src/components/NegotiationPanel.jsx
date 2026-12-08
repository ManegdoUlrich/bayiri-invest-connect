import { useEffect, useState, useCallback } from "react";
import { negotiationApi } from "@/api/negotiation";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  FileText, Receipt, CalendarClock, Plus, Trash2, Check, X, ShieldCheck,
  MessageSquare, ChevronDown, ExternalLink, Upload, Send, Building2,
} from "lucide-react";

const eur = (n) => `${Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;
const date = (d) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "");

const SECTIONS = [
  { key: "plan",       list: "plans",     label: "Plans",      Icon: FileText,      empty: "Aucun plan proposé pour le moment." },
  { key: "devis",      list: "quotes",    label: "Devis",      Icon: Receipt,       empty: "Aucun devis proposé pour le moment." },
  { key: "echeancier", list: "schedules", label: "Échéancier", Icon: CalendarClock, empty: "Aucun échéancier proposé pour le moment." },
];

const ROLE_LABEL = { client: "Client", partner: "Partenaire", admin: "Bayiri", agent: "Agent" };

function statusOf(item) {
  if (item.status === "accepte" && item.validatedAt) return { label: "Validé par Bayiri", cls: "bg-[#111110] text-white" };
  if (item.status === "accepte") return { label: "Accepté, en attente de Bayiri", cls: "bg-emerald-50 text-emerald-800 border border-emerald-200" };
  if (item.status === "refuse") return { label: "Modifications demandées", cls: "bg-rose-50 text-rose-800 border border-rose-200" };
  if (item.status === "remplace") return { label: "Remplacé", cls: "bg-[#F0EFEB] text-[#5A5A54]" };
  return { label: "En attente du client", cls: "bg-amber-50 text-amber-800 border border-amber-200" };
}

function StatusPill({ item }) {
  const s = statusOf(item);
  return <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${s.cls}`}>{s.label}</span>;
}

/* ---------- Contenu propre à chaque type ---------- */

function PlanBody({ item }) {
  const isImage = /\.(png|jpe?g|webp)$/i.test(item.fileName || "") || /\/image\/upload\//.test(item.fileUrl || "");
  return (
    <div className="space-y-3">
      {isImage && (
        <a href={item.fileUrl} target="_blank" rel="noreferrer" className="block">
          <img src={item.fileUrl} alt={item.title} className="w-full max-h-80 object-contain rounded-xl border border-[#EAEAE6] bg-[#F7F6F2]" />
        </a>
      )}
      <a href={item.fileUrl} target="_blank" rel="noreferrer"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#0A0A0A] underline underline-offset-4 decoration-[#C9C9C2] hover:decoration-[#0A0A0A]">
        <FileText className="w-4 h-4" />{item.fileName || "Ouvrir le plan"}<ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}

function QuoteBody({ item }) {
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm min-w-[480px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-[#5A5A54] border-b border-[#EAEAE6]">
            <th className="py-2 px-1 font-semibold">Poste</th>
            <th className="py-2 px-1 font-semibold text-right">Qté</th>
            <th className="py-2 px-1 font-semibold text-right">Prix unit.</th>
            <th className="py-2 px-1 font-semibold text-right">Montant</th>
          </tr>
        </thead>
        <tbody>
          {item.items.map((it) => (
            <tr key={it.id} className="border-b border-[#F0EFEB]">
              <td className="py-2.5 px-1">{it.label}</td>
              <td className="py-2.5 px-1 text-right tabular-nums text-[#5A5A54]">{Number(it.quantity).toLocaleString("fr-FR")}{it.unit ? ` ${it.unit}` : ""}</td>
              <td className="py-2.5 px-1 text-right tabular-nums text-[#5A5A54]">{eur(it.unitPrice)}</td>
              <td className="py-2.5 px-1 text-right tabular-nums font-medium">{eur(it.quantity * it.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} className="pt-3 px-1 text-right text-[#5A5A54]">Total</td>
            <td className="pt-3 px-1 text-right tabular-nums text-lg font-bold">{eur(item.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function ScheduleBody({ item, referenceTotal }) {
  return (
    <ol className="space-y-2">
      {item.installments.map((it, i) => (
        <li key={it.id} className="flex items-center gap-3 rounded-xl border border-[#EAEAE6] px-3.5 py-3">
          <span className="w-7 h-7 rounded-full bg-[#F0EFEB] text-[12px] font-semibold flex items-center justify-center shrink-0 tabular-nums">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{it.label}</p>
            {it.dueDate && <p className="text-xs text-[#5A5A54]">Échéance : {date(it.dueDate)}</p>}
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-semibold tabular-nums">{Number(it.percentage).toLocaleString("fr-FR")} %</p>
            {referenceTotal > 0 && <p className="text-xs text-[#5A5A54] tabular-nums">{eur((referenceTotal * it.percentage) / 100)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Fil de discussion d'une version ---------- */

function CommentThread({ comments, onSend, canComment }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try { await onSend(text.trim()); setText(""); } finally { setSending(false); }
  };
  return (
    <div className="space-y-3">
      {comments.length === 0 && <p className="text-xs text-[#5A5A54]">Pas encore d'échange sur cette version.</p>}
      {comments.map((c) => (
        <div key={c.id} className="text-sm">
          <p className="text-xs text-[#5A5A54] mb-0.5">
            <span className="font-semibold text-[#0A0A0A]">{c.author?.fullName || "Utilisateur"}</span>
            {" · "}{ROLE_LABEL[c.author?.role] || ""}{" · "}{date(c.createdAt)}
          </p>
          <p className="whitespace-pre-wrap leading-relaxed">{c.content}</p>
        </div>
      ))}
      {canComment && (
        <div className="flex gap-2 items-end pt-1">
          <Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Poser une question, demander une précision…" className="bg-white text-sm resize-none" />
          <Button size="icon" onClick={send} disabled={sending || !text.trim()} aria-label="Envoyer"><Send className="w-4 h-4" /></Button>
        </div>
      )}
    </div>
  );
}

/* ---------- Carte d'une version ---------- */

function VersionCard({ section, item, data, comments, perms, onAction, referenceTotal, compact }) {
  const [open, setOpen] = useState(!compact);
  const [showThread, setShowThread] = useState(false);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn) => { setBusy(true); try { await fn(); } finally { setBusy(false); } };

  return (
    <div className={`rounded-2xl border bg-white ${compact ? "border-[#EAEAE6]" : "border-[#DDDDD8] shadow-[0_1px_2px_rgba(10,10,10,0.04)]"}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full flex items-center gap-3 px-5 py-4 text-left">
        <span className="text-[11px] font-bold tracking-[0.08em] px-2 py-1 rounded-md bg-[#F0EFEB] tabular-nums">V{item.version}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate">
            {section.key === "plan" ? item.title : section.key === "devis" ? eur(item.total) : `${item.installments.length} tranche${item.installments.length > 1 ? "s" : ""}`}
          </p>
          <p className="text-xs text-[#5A5A54] truncate">Proposé par {item.createdBy?.fullName || "le partenaire"} le {date(item.createdAt)}</p>
        </div>
        <StatusPill item={item} />
        <ChevronDown className={`w-4 h-4 text-[#5A5A54] shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-[#F0EFEB] pt-4">
          {item.note && <p className="text-sm text-[#3A3A36] leading-relaxed whitespace-pre-wrap">{item.note}</p>}
          {section.key === "plan" && <PlanBody item={item} />}
          {section.key === "devis" && <QuoteBody item={item} />}
          {section.key === "echeancier" && <ScheduleBody item={item} referenceTotal={referenceTotal} />}

          {/* Décision du client */}
          {perms.canDecide && item.status === "propose" && !refusing && (
            <div className="flex flex-wrap gap-2 pt-1">
              <Button disabled={busy} onClick={() => run(() => onAction("decide", section.key, item.id, "accepte"))}>
                <Check className="w-4 h-4 mr-1.5" />Accepter cette version
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => setRefusing(true)}>
                <X className="w-4 h-4 mr-1.5" />Demander des modifications
              </Button>
            </div>
          )}
          {refusing && (
            <div className="space-y-2 rounded-xl bg-[#F7F6F2] p-3.5">
              <Label className="text-xs">Qu'est-ce qui doit changer ?</Label>
              <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="bg-white text-sm" placeholder="Ex. agrandir la cuisine, revoir le prix du gros œuvre…" />
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" onClick={() => { setRefusing(false); setReason(""); }}>Annuler</Button>
                <Button size="sm" disabled={busy || !reason.trim()}
                  onClick={() => run(async () => { await onAction("decide", section.key, item.id, "refuse", reason.trim()); setRefusing(false); setReason(""); })}>
                  Envoyer la demande
                </Button>
              </div>
            </div>
          )}

          {/* Validation Bayiri */}
          {perms.canValidate && item.status === "accepte" && !item.validatedAt && (
            <Button disabled={busy} onClick={() => run(() => onAction("validate", section.key, item.id))}>
              <ShieldCheck className="w-4 h-4 mr-1.5" />Valider définitivement
            </Button>
          )}
          {item.validatedAt && (
            <p className="text-xs text-[#5A5A54] flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" />Version définitive depuis le {date(item.validatedAt)}</p>
          )}

          {/* Échanges */}
          <div className="border-t border-[#F0EFEB] pt-3">
            <button type="button" onClick={() => setShowThread((v) => !v)} className="text-xs font-semibold text-[#3A3A36] inline-flex items-center gap-1.5 hover:text-[#0A0A0A]">
              <MessageSquare className="w-3.5 h-3.5" />
              Échanges ({comments.length})
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showThread ? "rotate-180" : ""}`} />
            </button>
            {showThread && (
              <div className="mt-3">
                <CommentThread comments={comments} canComment={perms.canComment} onSend={(content) => onAction("comment", section.key, item.id, content)} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Formulaires de proposition ---------- */

const EMPTY_LINE = { label: "", quantity: "1", unit: "", unitPrice: "" };
const EMPTY_TRANCHE = { label: "", percentage: "", dueDate: "" };
const num = (v) => Number(String(v).replace(",", "."));

function ProposeDialog({ section, open, onClose, onSubmit, previous }) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [lines, setLines] = useState([EMPTY_LINE]);
  const [tranches, setTranches] = useState([EMPTY_TRANCHE]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Reprend la version précédente comme base de travail
  useEffect(() => {
    if (!open) return;
    setError(null); setNote(""); setFile(null);
    setTitle(previous?.title || "");
    setLines(previous?.items?.length
      ? previous.items.map((i) => ({ label: i.label, quantity: String(i.quantity), unit: i.unit || "", unitPrice: String(i.unitPrice) }))
      : [EMPTY_LINE]);
    setTranches(previous?.installments?.length
      ? previous.installments.map((i) => ({ label: i.label, percentage: String(i.percentage), dueDate: i.dueDate ? i.dueDate.slice(0, 10) : "" }))
      : [EMPTY_TRANCHE]);
  }, [open, previous]);

  const total = lines.reduce((s, l) => s + (num(l.quantity) || 0) * (num(l.unitPrice) || 0), 0);
  const pct = tranches.reduce((s, t) => s + (num(t.percentage) || 0), 0);

  const submit = async () => {
    setError(null);
    let payload;
    if (section.key === "plan") {
      if (!title.trim() || !file) return setError("Ajoutez un titre et un fichier.");
      payload = { title: title.trim(), note, file };
    } else if (section.key === "devis") {
      const items = lines.filter((l) => l.label.trim()).map((l) => ({ label: l.label.trim(), quantity: num(l.quantity), unit: l.unit.trim() || null, unitPrice: num(l.unitPrice) }));
      if (!items.length || items.some((i) => !(i.quantity > 0) || !(i.unitPrice >= 0) || Number.isNaN(i.unitPrice))) return setError("Chaque ligne doit avoir un libellé, une quantité et un prix.");
      payload = { note, items };
    } else {
      const installments = tranches.filter((t) => t.label.trim()).map((t) => ({ label: t.label.trim(), percentage: num(t.percentage), dueDate: t.dueDate || null }));
      if (!installments.length || installments.some((i) => !(i.percentage > 0))) return setError("Chaque tranche doit avoir un libellé et un pourcentage.");
      if (Math.abs(installments.reduce((s, i) => s + i.percentage, 0) - 100) > 0.01) return setError("Le total des tranches doit faire 100 %.");
      payload = { note, installments };
    }
    setSaving(true);
    try { await onSubmit(section.key, payload); onClose(); }
    catch (e) { setError(e.message || "Erreur"); }
    finally { setSaving(false); }
  };

  const setLine = (i, k, v) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const setTranche = (i, k, v) => setTranches((ts) => ts.map((t, j) => (j === i ? { ...t, [k]: v } : t)));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {section.key === "plan" ? "Proposer un plan" : section.key === "devis" ? "Proposer un devis" : "Proposer un échéancier"}
            {previous ? ` (V${previous.version + 1})` : ""}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {section.key === "plan" && (
            <>
              <div>
                <Label>Titre du plan</Label>
                <Input className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Plan de masse, villa R+1" />
              </div>
              <div>
                <Label>Fichier (PDF ou image)</Label>
                <label className="mt-1 flex items-center gap-3 rounded-xl border border-dashed border-[#C9C9C2] px-4 py-4 cursor-pointer hover:bg-[#F7F6F2]">
                  <Upload className="w-4 h-4 text-[#5A5A54]" />
                  <span className="text-sm truncate">{file ? file.name : "Choisir un fichier"}</span>
                  <input type="file" accept=".pdf,image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </label>
              </div>
            </>
          )}

          {section.key === "devis" && (
            <div className="space-y-2">
              <div className="hidden sm:grid grid-cols-[1fr_70px_70px_100px_32px] gap-2 text-[11px] uppercase tracking-[0.12em] text-[#5A5A54] font-semibold px-0.5">
                <span>Poste</span><span>Qté</span><span>Unité</span><span>Prix unit. €</span><span />
              </div>
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-[1fr_32px] sm:grid-cols-[1fr_70px_70px_100px_32px] gap-2 items-center">
                  <Input value={l.label} onChange={(e) => setLine(i, "label", e.target.value)} placeholder="Fondations" className="col-span-1" />
                  <div className="col-span-2 sm:contents grid grid-cols-3 gap-2 order-last sm:order-none">
                    <Input inputMode="decimal" value={l.quantity} onChange={(e) => setLine(i, "quantity", e.target.value)} placeholder="Qté" />
                    <Input value={l.unit} onChange={(e) => setLine(i, "unit", e.target.value)} placeholder="m²" />
                    <Input inputMode="decimal" value={l.unitPrice} onChange={(e) => setLine(i, "unitPrice", e.target.value)} placeholder="Prix" />
                  </div>
                  <Button variant="ghost" size="icon" className="h-9 w-8" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} aria-label="Retirer la ligne">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <Button variant="outline" size="sm" onClick={() => setLines((ls) => [...ls, EMPTY_LINE])}><Plus className="w-3.5 h-3.5 mr-1" />Ajouter une ligne</Button>
                <p className="text-sm">Total <span className="font-bold tabular-nums ml-1">{eur(total)}</span></p>
              </div>
            </div>
          )}

          {section.key === "echeancier" && (
            <div className="space-y-2">
              {tranches.map((t, i) => (
                <div key={i} className="grid grid-cols-[1fr_80px_32px] sm:grid-cols-[1fr_80px_150px_32px] gap-2 items-center">
                  <Input value={t.label} onChange={(e) => setTranche(i, "label", e.target.value)} placeholder={i === 0 ? "Acompte au démarrage" : "Fin du gros œuvre"} />
                  <Input inputMode="decimal" value={t.percentage} onChange={(e) => setTranche(i, "percentage", e.target.value)} placeholder="%" />
                  <Input type="date" value={t.dueDate} onChange={(e) => setTranche(i, "dueDate", e.target.value)} className="hidden sm:block" />
                  <Button variant="ghost" size="icon" className="h-9 w-8" disabled={tranches.length === 1} onClick={() => setTranches((ts) => ts.filter((_, j) => j !== i))} aria-label="Retirer la tranche">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <Button variant="outline" size="sm" onClick={() => setTranches((ts) => [...ts, EMPTY_TRANCHE])}><Plus className="w-3.5 h-3.5 mr-1" />Ajouter une tranche</Button>
                <p className={`text-sm tabular-nums ${Math.abs(pct - 100) < 0.01 ? "text-emerald-700" : "text-[#5A5A54]"}`}>
                  Total <span className="font-bold">{pct.toLocaleString("fr-FR")} %</span> / 100 %
                </p>
              </div>
            </div>
          )}

          <div>
            <Label>Note pour le client (facultatif)</Label>
            <Textarea className="mt-1" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={previous ? "Ce qui a changé par rapport à la version précédente…" : "Hypothèses, délais, matériaux retenus…"} />
          </div>

          {error && <p className="text-sm text-rose-700">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button onClick={submit} disabled={saving}>{saving ? "Envoi…" : "Envoyer au client"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Panneau principal ---------- */

export default function NegotiationPanel({ projectId }) {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [active, setActive] = useState("plan");
  const [proposing, setProposing] = useState(null);

  const load = useCallback(async () => {
    try { setData(await negotiationApi.get(projectId)); setError(null); }
    catch (e) { setError(e.message || "Impossible de charger la négociation"); }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  if (error) return <div className="rounded-2xl border border-[#EAEAE6] bg-white p-8 text-center text-sm text-[#5A5A54]">{error}</div>;
  if (!data) return (
    <div className="flex items-center justify-center h-40">
      <div className="w-7 h-7 border-4 border-[#EAEAE6] border-t-[#111110] rounded-full animate-spin" />
    </div>
  );

  const perms = { ...data.permissions, canComment: true };
  const section = SECTIONS.find((s) => s.key === active);
  const items = data[section.list];
  const [current, ...history] = items;
  const commentsFor = (id) => data.comments.filter((c) => c.targetId === id);
  const locked = items.some((i) => i.validatedAt);

  const latestQuote = data.quotes.find((q) => q.status === "accepte") || data.quotes[0];
  const referenceTotal = latestQuote ? Number(latestQuote.total) : 0;

  const onAction = async (kind, target, id, ...args) => {
    try {
      if (kind === "decide") await negotiationApi.decide(target, id, args[0], args[1]);
      if (kind === "validate") await negotiationApi.validate(target, id);
      if (kind === "comment") await negotiationApi.comment(target, id, args[0]);
      await load();
      if (kind === "decide") toast({ title: args[0] === "accepte" ? "Version acceptée" : "Demande envoyée au partenaire" });
      if (kind === "validate") toast({ title: "Version validée" });
    } catch (e) {
      toast({ title: e.message || "Erreur", variant: "destructive" });
      throw e;
    }
  };

  const onPropose = async (target, payload) => {
    if (target === "plan") await negotiationApi.proposePlan(projectId, payload);
    if (target === "devis") await negotiationApi.proposeQuote(projectId, payload);
    if (target === "echeancier") await negotiationApi.proposeSchedule(projectId, payload);
    await load();
    toast({ title: "Proposition envoyée au client" });
  };

  const stepState = (s) => {
    const list = data[s.list];
    if (list.some((i) => i.validatedAt)) return "Validé";
    if (list[0]?.status === "accepte") return "Accepté";
    if (list[0]?.status === "propose") return "À examiner";
    if (list[0]?.status === "refuse") return "En révision";
    return "À venir";
  };

  return (
    <div className="space-y-5">
      {/* Bandeau partenaire */}
      {data.project.partner && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#EAEAE6] bg-white px-5 py-4">
          {data.project.partner.photoUrl
            ? <img src={data.project.partner.photoUrl} alt="" className="w-10 h-10 rounded-xl object-cover" />
            : <div className="w-10 h-10 rounded-xl bg-[#F0EFEB] flex items-center justify-center"><Building2 className="w-5 h-5 text-[#3A3A36]" /></div>}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#5A5A54] font-semibold">Entreprise de construction</p>
            <p className="text-sm font-semibold truncate">{data.project.partner.name}</p>
          </div>
          <p className="hidden md:block text-xs text-[#5A5A54] max-w-xs text-right">
            Le partenaire propose, le client accepte ou demande des modifications, Bayiri valide la version définitive.
          </p>
        </div>
      )}

      {!data.project.partner && (
        <div className="rounded-2xl border border-[#EAEAE6] bg-white p-8 text-center text-sm text-[#5A5A54]">
          Aucun partenaire n'est encore associé à ce projet.
        </div>
      )}

      {/* Onglets Plans / Devis / Échéancier */}
      <div className="grid grid-cols-3 gap-2">
        {SECTIONS.map((s) => {
          const on = s.key === active;
          return (
            <button key={s.key} type="button" onClick={() => setActive(s.key)}
              className={`rounded-2xl border px-3 sm:px-4 py-3 text-left transition-colors ${on ? "border-[#111110] bg-white" : "border-[#EAEAE6] bg-white/60 hover:bg-white"}`}>
              <span className="flex items-center gap-2 text-sm font-semibold"><s.Icon className="w-4 h-4 shrink-0" />{s.label}</span>
              <span className="block text-[11px] text-[#5A5A54] mt-0.5">{stepState(s)}</span>
            </button>
          );
        })}
      </div>

      {/* Action partenaire */}
      {perms.canPropose && !locked && (
        <div className="flex justify-end">
          <Button onClick={() => setProposing(section)}>
            <Plus className="w-4 h-4 mr-1.5" />
            {current ? "Nouvelle version" : `Proposer ${section.key === "plan" ? "un plan" : section.key === "devis" ? "un devis" : "un échéancier"}`}
          </Button>
        </div>
      )}

      {/* Version courante */}
      {current ? (
        <VersionCard key={current.id} section={section} item={current} data={data} comments={commentsFor(current.id)} perms={perms} onAction={onAction} referenceTotal={referenceTotal} />
      ) : (
        <div className="rounded-2xl border border-dashed border-[#DDDDD8] p-10 text-center">
          <section.Icon className="w-8 h-8 mx-auto mb-2 text-[#C9C9C2]" />
          <p className="text-sm text-[#5A5A54]">{section.empty}</p>
        </div>
      )}

      {/* Historique */}
      {history.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#5A5A54] font-semibold pt-2">Versions précédentes</p>
          {history.map((item) => (
            <VersionCard key={item.id} compact section={section} item={item} data={data} comments={commentsFor(item.id)} perms={perms} onAction={onAction} referenceTotal={referenceTotal} />
          ))}
        </div>
      )}

      <ProposeDialog section={proposing || section} open={!!proposing} onClose={() => setProposing(null)} onSubmit={onPropose} previous={proposing ? current : null} />
    </div>
  );
}

import { useState } from "react";
import { Wallet, Plus, Check, X, CalendarDays, ListOrdered } from "lucide-react";
import { paymentsApi } from "@/api/payments";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PaymentModal from "@/components/PaymentModal";

const eur = (n) => `${Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;
const day = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export const PAYMENT_STATUS = {
  a_payer:               { label: "À payer",            cls: "bg-amber-50 text-amber-800 border border-amber-200" },
  en_retard:             { label: "En retard",          cls: "bg-rose-50 text-rose-800 border border-rose-200" },
  en_attente_validation: { label: "Signalé, à vérifier", cls: "bg-sky-50 text-sky-800 border border-sky-200" },
  a_jour:                { label: "Reçu",               cls: "bg-emerald-50 text-emerald-800 border border-emerald-200" },
  suspendu:              { label: "Suspendu",           cls: "bg-[#F0EFEB] text-[#5A5A54]" },
};

function NewRequest({ project, onDone, onCancel }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ description: "", amount: "", dueDate: "" });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await paymentsApi.request({ projectId: project.id, description: form.description, amount: Number(String(form.amount).replace(",", ".")), dueDate: form.dueDate || null });
      toast({ title: "Demande de paiement envoyée au client" });
      onDone();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };
  return (
    <div className="rounded-xl bg-[#F7F6F2] p-4 space-y-3">
      <div className="grid sm:grid-cols-[1fr_140px_170px] gap-3">
        <div><Label>Objet</Label><Input className="mt-1 bg-white" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Acompte 30 % au démarrage" /></div>
        <div><Label>Montant (€)</Label><Input className="mt-1 bg-white" inputMode="decimal" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="12 000" /></div>
        <div><Label>À régler avant le</Label><Input type="date" className="mt-1 bg-white" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} /></div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>Annuler</Button>
        <Button size="sm" disabled={busy || !form.description.trim() || !form.amount} onClick={save}>{busy ? "Envoi…" : "Envoyer la demande"}</Button>
      </div>
    </div>
  );
}

export function PaymentRow({ pay, isAdmin, isClient, reload, onPayOnline }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState(null); // 'declare' | 'reject'
  const [text, setText] = useState("");
  const st = PAYMENT_STATUS[pay.status] || { label: pay.status, cls: "bg-[#F0EFEB]" };
  const open = ["a_payer", "en_retard"].includes(pay.status);

  const act = async (fn, msg) => {
    setBusy(true);
    try { await fn(); toast({ title: msg }); setMode(null); setText(""); await reload(); }
    catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  return (
    <li className="rounded-xl border border-[#EAEAE6] px-4 py-3 space-y-2">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{pay.description || "Paiement"}</p>
          <p className="text-xs text-[#5A5A54] flex flex-wrap gap-x-3">
            {pay.nextDueDate && <span className="inline-flex items-center gap-1"><CalendarDays className="w-3 h-3" />Avant le {day(pay.nextDueDate)}</span>}
            {pay.declaredAt && pay.status !== "a_jour" && <span>Signalé le {day(pay.declaredAt)}{pay.reference ? `, réf. ${pay.reference}` : ""}</span>}
            {pay.status === "a_jour" && pay.confirmedAt && <span>Réception confirmée le {day(pay.confirmedAt)}</span>}
          </p>
          {pay.reviewNote && open && <p className="text-xs text-rose-800 mt-1">Bayiri : {pay.reviewNote}</p>}
        </div>
        <p className="font-heading font-bold tabular-nums">{eur(pay.amount)}</p>
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${st.cls}`}>{st.label}</span>
      </div>

      {!mode && (
        <div className="flex flex-wrap gap-2">
          {isClient && open && (
            <>
              <Button size="sm" onClick={() => onPayOnline(pay)}>Payer en ligne</Button>
              <Button size="sm" variant="outline" onClick={() => setMode("declare")}>J'ai payé par virement</Button>
            </>
          )}
          {isClient && pay.status === "en_attente_validation" && (
            <p className="text-xs text-[#5A5A54]">Bayiri vérifie la réception des fonds. Vous serez prévenu dès confirmation.</p>
          )}
          {isAdmin && (open || pay.status === "en_attente_validation") && (
            <Button size="sm" disabled={busy} onClick={() => act(() => paymentsApi.confirm(pay.id), "Réception confirmée, le client est prévenu")}>
              <Check className="w-3.5 h-3.5 mr-1.5" />Confirmer la réception
            </Button>
          )}
          {isAdmin && pay.status === "en_attente_validation" && (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => setMode("reject")}><X className="w-3.5 h-3.5 mr-1.5" />Fonds non reçus</Button>
          )}
        </div>
      )}

      {mode && (
        <div className="flex flex-wrap gap-2">
          <Input className="flex-1 min-w-[220px]" autoFocus value={text} onChange={e => setText(e.target.value)}
            placeholder={mode === "declare" ? "Référence du virement ou du transfert (facultatif)" : "Ce qui manque (visible par le client)"} />
          {mode === "declare"
            ? <Button size="sm" disabled={busy} onClick={() => act(() => paymentsApi.declare(pay.id, text), "Paiement signalé à Bayiri")}>Signaler le paiement</Button>
            : <Button size="sm" disabled={busy || !text.trim()} onClick={() => act(() => paymentsApi.reject(pay.id, text), "Le client est prévenu")}>Envoyer</Button>}
          <Button size="sm" variant="ghost" onClick={() => { setMode(null); setText(""); }}>Annuler</Button>
        </div>
      )}
    </li>
  );
}

export default function ProjectPaymentsPanel({ project, user, reload }) {
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(null);
  const pays = project.payments || [];
  const isAdmin = user?.role === "admin";
  const isClient = user?.role === "client" && project.clientId === user.id;
  const requested = pays.reduce((s, p) => s + (p.amount || 0), 0);
  const received = pays.filter(p => p.status === "a_jour").reduce((s, p) => s + (p.amount || 0), 0);
  const fromScheduleDone = pays.some(p => p.installmentId);

  const fromSchedule = async () => {
    setBusy(true);
    try {
      const created = await paymentsApi.fromSchedule(project.id);
      toast({ title: `${created.length} échéance${created.length > 1 ? "s" : ""} créée${created.length > 1 ? "s" : ""}. Le client est prévenu de la première.` });
      await reload();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  return (
    <section className="rounded-2xl border border-[#EAEAE6] bg-white">
      <header className="flex flex-wrap items-start gap-3 px-5 py-4 border-b border-[#F0EFEB]">
        <Wallet className="w-5 h-5 mt-0.5 text-[#3A3A36] shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Paiements</h3>
          <p className="text-xs text-[#5A5A54] mt-0.5">
            {isAdmin
              ? "Envoyez une demande de paiement, puis confirmez la réception des fonds. Le suivi du chantier démarre au premier paiement confirmé."
              : "Bayiri vous adresse chaque demande de paiement. Un paiement n'est compté qu'une fois sa réception confirmée par Bayiri."}
          </p>
        </div>
        {isAdmin && !adding && (
          <div className="flex flex-wrap gap-2">
            {project.type === "construction" && !fromScheduleDone && (
              <Button size="sm" variant="outline" disabled={busy} onClick={fromSchedule}><ListOrdered className="w-3.5 h-3.5 mr-1.5" />Depuis l'échéancier</Button>
            )}
            <Button size="sm" onClick={() => setAdding(true)}><Plus className="w-3.5 h-3.5 mr-1" />Demande de paiement</Button>
          </div>
        )}
      </header>
      <div className="p-5 space-y-4">
        {pays.length > 0 && (
          <dl className="grid grid-cols-3 gap-3 text-center">
            {[["Demandé", requested], ["Reçu", received], ["Reste", requested - received]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-[#F7F6F2] py-3">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#5A5A54]">{k}</dt>
                <dd className="font-heading font-bold tabular-nums mt-0.5">{eur(v)}</dd>
              </div>
            ))}
          </dl>
        )}
        {adding && <NewRequest project={project} onCancel={() => setAdding(false)} onDone={async () => { setAdding(false); await reload(); }} />}
        {pays.length === 0 && !adding && (
          <p className="text-sm text-[#5A5A54]">
            {isAdmin
              ? (project.signatureStatus === "signe" ? "Contrat signé : créez la première demande de paiement." : "Les demandes de paiement se créent après la signature du contrat.")
              : "Aucune demande de paiement pour l'instant."}
          </p>
        )}
        {pays.length > 0 && (
          <ul className="space-y-2">
            {pays.map(p => <PaymentRow key={p.id} pay={p} isAdmin={isAdmin} isClient={isClient} reload={reload} onPayOnline={setPaying} />)}
          </ul>
        )}
      </div>
      <PaymentModal payment={paying} open={!!paying} onClose={() => setPaying(null)} />
    </section>
  );
}

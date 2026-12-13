import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { paymentsApi } from "@/api/payments";
import { useToast } from "@/components/ui/use-toast";
import { Check, X, Trash2, ArrowUpRight, Eye, Hourglass, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatCard from "../../components/StatCard";
import { PAYMENT_STATUS } from "@/components/ProjectPaymentsPanel";

const eur = (n) => `${Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;

const FILTERS = [
  { value: "check",   label: "À vérifier",           match: p => p.status === "en_attente_validation" },
  { value: "waiting", label: "En attente du client", match: p => ["a_payer", "en_retard"].includes(p.status) },
  { value: "paid",    label: "Reçus",                match: p => p.status === "a_jour" },
  { value: "all",     label: "Tous",                 match: () => true },
];

export default function AdminPayments() {
  const { toast } = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("check");
  const [search, setSearch] = useState("");
  const [rejecting, setRejecting] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(null);

  const load = () => paymentsApi.list().then(p => setPayments(p)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  // Par défaut, on montre ce qui demande une action ; s'il n'y a rien, tout
  useEffect(() => {
    if (!loading && filter === "check" && !payments.some(FILTERS[0].match)) setFilter("waiting");
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (id, fn, msg) => {
    setBusy(id);
    try { await fn(); toast({ title: msg }); setRejecting(null); setNote(""); await load(); }
    catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(null); }
  };

  const q = search.trim().toLowerCase();
  const rows = payments
    .filter(FILTERS.find(f => f.value === filter).match)
    .filter(p => !q || [p.client?.fullName, p.client?.email, p.project?.title, p.description].some(v => v?.toLowerCase().includes(q)));

  const toCheck = payments.filter(FILTERS[0].match);
  const waiting = payments.filter(FILTERS[1].match);
  const received = payments.filter(FILTERS[2].match).reduce((s, p) => s + (p.amount || 0), 0);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold">Paiements</h1>
        <p className="text-sm text-muted-foreground mt-1">Les demandes de paiement se créent depuis la fiche du projet, onglet Paiements. Ici, vous confirmez la réception des fonds.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={Eye} label="À vérifier" value={toCheck.length} />
        <StatCard icon={Hourglass} label="En attente du client" value={eur(waiting.reduce((s, p) => s + (p.amount || 0), 0))} />
        <StatCard icon={Wallet} label="Reçus" value={eur(received)} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(f => {
          const n = payments.filter(f.match).length;
          return (
            <button key={f.value} onClick={() => setFilter(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-sm border ${filter === f.value ? "bg-[#111110] text-white border-[#111110]" : "bg-white border-[#DDDDD8] hover:border-[#111110]"}`}>
              {f.label} <span className="opacity-60">{n}</span>
            </button>
          );
        })}
        <Input placeholder="Client, projet, objet…" value={search} onChange={e => setSearch(e.target.value)} className="sm:ml-auto max-w-xs" />
      </div>

      <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="text-left p-4 font-medium">Projet et client</th>
                <th className="text-left p-4 font-medium">Objet</th>
                <th className="text-left p-4 font-medium">Statut</th>
                <th className="text-right p-4 font-medium">Montant</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(p => {
                const st = PAYMENT_STATUS[p.status] || { label: p.status, cls: "" };
                const canConfirm = ["a_payer", "en_retard", "en_attente_validation"].includes(p.status);
                return (
                  <tr key={p.id} className="border-b border-border/30 align-top">
                    <td className="p-4">
                      {p.project
                        ? <Link to={`/projects/${p.project.id}`} className="font-semibold hover:underline inline-flex items-center gap-1">{p.project.title}<ArrowUpRight className="w-3.5 h-3.5" /></Link>
                        : <span className="font-semibold">Sans projet</span>}
                      <p className="text-xs text-muted-foreground">{p.client?.fullName || p.client?.email}</p>
                    </td>
                    <td className="p-4">
                      <p>{p.description || "Paiement"}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.nextDueDate ? `Avant le ${new Date(p.nextDueDate).toLocaleDateString("fr-FR")}` : ""}
                        {p.reference ? ` · réf. ${p.reference}` : ""}
                      </p>
                    </td>
                    <td className="p-4"><span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${st.cls}`}>{st.label}</span></td>
                    <td className="p-4 text-right font-heading font-bold tabular-nums whitespace-nowrap">{eur(p.amount)}</td>
                    <td className="p-4">
                      {rejecting === p.id ? (
                        <div className="flex flex-wrap justify-end gap-2">
                          <Input autoFocus className="w-56" value={note} onChange={e => setNote(e.target.value)} placeholder="Ce qui manque" />
                          <Button size="sm" disabled={!note.trim() || busy === p.id} onClick={() => act(p.id, () => paymentsApi.reject(p.id, note), "Le client est prévenu")}>Envoyer</Button>
                          <Button size="sm" variant="ghost" onClick={() => setRejecting(null)}>Annuler</Button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap justify-end gap-2">
                          {canConfirm && (
                            <Button size="sm" disabled={busy === p.id} onClick={() => act(p.id, () => paymentsApi.confirm(p.id), "Réception confirmée")}>
                              <Check className="w-3.5 h-3.5 mr-1" />Reçu
                            </Button>
                          )}
                          {p.status === "en_attente_validation" && (
                            <Button size="sm" variant="outline" onClick={() => setRejecting(p.id)}><X className="w-3.5 h-3.5 mr-1" />Non reçu</Button>
                          )}
                          {p.status !== "a_jour" && (
                            <Button size="icon" variant="ghost" aria-label="Supprimer la demande" className="text-muted-foreground" disabled={busy === p.id}
                              onClick={() => act(p.id, () => paymentsApi.delete(p.id), "Demande supprimée")}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-muted-foreground">Rien dans cette liste.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

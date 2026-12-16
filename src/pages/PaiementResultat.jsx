import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, XCircle, Loader2 } from "lucide-react";
import { paymentsApi } from "@/api/payments";
import { Button } from "@/components/ui/button";

// Page de retour après LigdiCash : /paiement/resultat?ref=BAY-…
// L'API revérifie le statut chez LigdiCash à chaque appel ; on interroge quelques fois
// tant que l'opérateur n'a pas répondu (un paiement Mobile Money prend 1 à 2 minutes).
export default function PaiementResultat() {
  const [params] = useSearchParams();
  const ref = params.get("ref") || "";
  const cancelled = params.get("annule") === "1";
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const tries = useRef(0);

  const load = async () => {
    try {
      const d = await paymentsApi.ligdicashStatus(ref);
      setData(d);
      return d;
    } catch (e) {
      setError(e.message || "Transaction introuvable");
      return null;
    }
  };

  useEffect(() => {
    if (!ref) { setError("Référence de paiement manquante"); return; }
    let timer;
    const tick = async () => {
      const d = await load();
      tries.current += 1;
      if (d && ["pending", "processing"].includes(d.status) && d.provider !== "simulation" && tries.current < 24) {
        timer = setTimeout(tick, 5000);
      }
    };
    tick();
    return () => clearTimeout(timer);
  }, [ref]);

  const simulate = async (fail) => {
    setBusy(true);
    try { await paymentsApi.ligdicashSimulate(ref, fail); await load(); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };

  const status = data?.status;
  const done = status === "success" || data?.payment?.status === "a_jour";
  const failed = status === "failed" || status === "expired";
  const projectLink = data?.payment?.projectId ? `/projects/${data.payment.projectId}?tab=payments` : "/payments";

  let icon, title, text;
  if (error) { icon = <XCircle className="w-12 h-12 text-red-600" />; title = "Paiement introuvable"; text = error; }
  else if (!data) { icon = <Loader2 className="w-12 h-12 animate-spin text-muted-foreground" />; title = "Vérification du paiement…"; text = "Un instant, nous interrogeons LigdiCash."; }
  else if (done) { icon = <CheckCircle2 className="w-12 h-12 text-green-600" />; title = "Paiement reçu"; text = `Merci. ${Number(data.amountXof).toLocaleString("fr-FR")} FCFA ont bien été reçus pour « ${data.payment?.description || "votre paiement"} ». Vous recevez aussi une notification.`; }
  else if (failed || (cancelled && status !== "processing")) { icon = <XCircle className="w-12 h-12 text-red-600" />; title = cancelled ? "Paiement annulé" : "Paiement non abouti"; text = "Aucun montant n'a été validé. Vous pouvez réessayer depuis l'onglet Paiements, ou régler par virement."; }
  else { icon = <Clock className="w-12 h-12 text-amber-600" />; title = "Paiement en cours de confirmation"; text = "Validez l'opération sur votre téléphone si ce n'est pas encore fait. Cette page se met à jour toute seule ; vous pouvez aussi la fermer : vous serez notifié dès la confirmation."; }

  return (
    <div className="max-w-lg mx-auto py-10">
      <div className="bg-card rounded-2xl border border-border/60 p-8 text-center space-y-4">
        <div className="flex justify-center">{icon}</div>
        <h1 className="text-2xl font-heading font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">{text}</p>
        {ref && <p className="text-xs text-muted-foreground font-mono">Référence : {ref}</p>}

        {data?.provider === "simulation" && !done && !failed && (
          <div className="rounded-xl border border-dashed border-amber-400 bg-amber-50 p-4 space-y-3">
            <p className="text-xs text-amber-800">Mode test : LigdiCash n'est pas configuré. Simulez la réponse de l'opérateur.</p>
            <div className="flex gap-2 justify-center">
              <Button size="sm" disabled={busy} onClick={() => simulate(false)}>Simuler un succès</Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => simulate(true)}>Simuler un échec</Button>
            </div>
          </div>
        )}

        <div className="pt-2">
          <Link to={projectLink}><Button variant="outline">Retour aux paiements</Button></Link>
        </div>
      </div>
    </div>
  );
}

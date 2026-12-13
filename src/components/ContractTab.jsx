import { useEffect, useState } from "react";
import { Shield, CheckCircle, Clock, PenLine, Globe, Calendar, User, Hash, AlertCircle, RotateCcw, Send, Save } from "lucide-react";
import { buildContract } from "@/lib/contractTemplate";
import { projectsApi } from "@/api/projects";
import { negotiationApi } from "@/api/negotiation";
import { useToast } from "@/components/ui/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const defaultContract = (project) => buildContract(project);

/* ---------- Relecture et envoi du contrat (admin) ---------- */
function ContractEditor({ project, reload }) {
  const { toast } = useToast();
  const [text, setText] = useState(project.contractContent || "");
  const [busy, setBusy] = useState(false);
  const [extras, setExtras] = useState({});
  const pending = project.signatureStatus === "en_attente";
  const dirty = text !== (project.contractContent || "");
  const missingDocs = (project.documents || []).filter(d => d.required && d.status !== "valide");

  // Devis et échéancier validés : repris dans le modèle
  useEffect(() => {
    if (!project.partnerId) return;
    negotiationApi.get(project.id).then(n => setExtras({
      quote: n.quotes?.find(q => q.validatedAt),
      schedule: n.schedules?.find(x => x.validatedAt),
    })).catch(() => {});
  }, [project.id, project.partnerId]);

  useEffect(() => { setText(project.contractContent || ""); }, [project.contractContent]);

  const run = async (data, msg) => {
    setBusy(true);
    try { await projectsApi.update(project.id, data); toast({ title: msg }); await reload(); }
    catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  const blocker = !text.trim() ? "Rédigez ou générez le contrat."
    : missingDocs.length ? `Documents obligatoires à valider : ${missingDocs.map(d => d.label).join(", ")}.`
    : null;

  return (
    <section className="rounded-2xl border border-[#EAEAE6] bg-white">
      <header className="flex flex-wrap items-start gap-3 px-5 py-4 border-b border-[#F0EFEB]">
        <Shield className="w-5 h-5 mt-0.5 text-[#3A3A36] shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Contrat à relire</h3>
          <p className="text-xs text-[#5A5A54] mt-0.5">
            {pending
              ? "Envoyé au client, en attente de sa signature. Pour corriger le texte, retirez d'abord la demande."
              : "Le client ne voit le contrat qu'une fois envoyé. Il signe exactement le texte enregistré ici."}
          </p>
        </div>
        {!pending && (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setText(buildContract(project, extras))}>
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />{text ? "Régénérer depuis le modèle" : "Générer depuis le modèle"}
          </Button>
        )}
      </header>
      <div className="p-5 space-y-3">
        <Textarea
          value={text}
          onChange={e => setText(e.target.value)}
          readOnly={pending}
          rows={18}
          className="font-mono text-[13px] leading-relaxed"
          placeholder="Cliquez sur « Générer depuis le modèle » : le contrat reprend le client, l'entreprise, le devis et l'échéancier validés. Adaptez ensuite le texte."
        />
        {!pending && blocker && <p className="text-xs text-[#8A5A00]">{blocker}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          {pending ? (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => run({ signatureStatus: "non_demande" }, "Demande de signature retirée")}>
              Retirer la demande pour modifier
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" disabled={busy || !dirty} onClick={() => run({ contractContent: text }, "Contrat enregistré")}>
                <Save className="w-3.5 h-3.5 mr-1.5" />Enregistrer
              </Button>
              <Button size="sm" disabled={busy || !!blocker} onClick={() => run({ contractContent: text, signatureStatus: "en_attente" }, "Contrat envoyé, le client est invité à signer")}>
                <Send className="w-3.5 h-3.5 mr-1.5" />Envoyer pour signature
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function ContractTab({ project, onSign, user, reload }) {
  const contractText = project?.contractContent || defaultContract(project);
  const isSigned = project?.signatureStatus === "signe";
  const isPending = project?.signatureStatus === "en_attente";
  const isNotRequested = !project?.signatureStatus || project?.signatureStatus === "non_demande";
  const isAdmin = user?.role === "admin";
  const isClient = user?.role === "client";

  if (isAdmin && !isSigned) return <ContractEditor project={project} reload={reload} />;

  return (
    <div className="space-y-6">
      {/* Status banner */}
      {isSigned && (
        <div className="flex items-center gap-3 p-4 bg-green-500/5 border border-green-500/20 rounded-2xl">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <p className="font-semibold text-green-700 text-sm">Contrat signé</p>
            <p className="text-xs text-green-600">
              Signé le {new Date(project.signatureDate).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "medium" })}
            </p>
          </div>
          <Badge className="ml-auto bg-green-500 text-white">Signé</Badge>
        </div>
      )}
      {isPending && (
        <div className="flex items-center justify-between gap-4 p-4 bg-primary/5 border border-primary/20 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <PenLine className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">Signature requise</p>
              <p className="text-xs text-muted-foreground">Votre contrat est prêt à signer électroniquement</p>
            </div>
          </div>
          {isClient && (
            <Button onClick={onSign}>
              <PenLine className="w-4 h-4 mr-2" /> Signer maintenant
            </Button>
          )}
        </div>
      )}
      {isNotRequested && (
        <div className="flex items-center gap-3 p-4 bg-muted/30 border border-border rounded-2xl">
          <Clock className="w-5 h-5 text-muted-foreground shrink-0" />
          <p className="text-sm text-muted-foreground">
            Bayiri prépare votre contrat. Il vous sera envoyé pour signature une fois les plans, le devis et les documents demandés validés.
          </p>
        </div>
      )}

      {/* Contract text */}
      {!isNotRequested && <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            <span className="font-semibold text-sm">Contrat de prestation : {project?.title}</span>
          </div>
          {isSigned && <Badge variant="outline" className="text-green-700 border-green-500/30 bg-green-500/5">Signé</Badge>}
          {isPending && <Badge variant="outline" className="text-amber-700 border-amber-500/30 bg-amber-500/5">En attente de signature</Badge>}
        </div>
        <ScrollArea className="h-72 p-5">
          <pre className="text-sm font-mono leading-relaxed whitespace-pre-wrap text-foreground/80">{contractText}</pre>
        </ScrollArea>
      </div>}

      {/* Certificate (only if signed) */}
      {isSigned && (
        <div className="bg-card rounded-2xl border-2 border-green-500/30 overflow-hidden">
          <div className="px-5 py-4 bg-green-500/5 border-b border-green-500/20 flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-600" />
            <span className="font-semibold text-sm text-green-700">Certificat de signature électronique</span>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
              <Calendar className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Date et heure de signature</p>
                <p className="font-semibold text-sm">
                  {new Date(project.signatureDate).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "medium" })}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
              <Globe className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Adresse IP signataire</p>
                <p className="font-semibold text-sm font-mono">{project.signatureIp || "Enregistrée"}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
              <User className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Signataire</p>
                <p className="font-semibold text-sm">{project.client?.email || "—"}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl">
              <Hash className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Référence du contrat</p>
                <p className="font-mono text-xs break-all text-foreground/70">{project.id}</p>
              </div>
            </div>
          </div>
          {/* Signature image */}
          {project.signatureUrl && (
            <div className="px-5 pb-5">
              <p className="text-xs text-muted-foreground mb-2">Signature manuscrite numérisée</p>
              <div className="border border-green-500/20 rounded-xl p-4 bg-white flex justify-center">
                <img src={project.signatureUrl} alt="Signature" className="max-h-24 object-contain" />
              </div>
            </div>
          )}
          <div className="px-5 pb-5">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Signature électronique conforme au Règlement eIDAS (UE) n°910/2014. Valeur juridique contraignante.
            </p>
          </div>
        </div>
      )}

      {/* Sign button at bottom if pending */}
      {isPending && isClient && (
        <div className="text-center">
          <Button size="lg" onClick={onSign} className="px-8">
            <PenLine className="w-4 h-4 mr-2" /> Signer le contrat maintenant
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Signature sécurisée : votre IP et la date seront enregistrées
          </p>
        </div>
      )}
    </div>
  );
}
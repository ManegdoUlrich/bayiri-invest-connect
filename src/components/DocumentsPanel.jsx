import { useRef, useState } from "react";
import { FileCheck2, Upload, Check, X, Plus, Trash2, ExternalLink } from "lucide-react";
import { projectsApi } from "@/api/projects";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Pièces courantes proposées à l'admin en un clic
const SUGGESTIONS = [
  { label: "Pièce d'identité du client", description: "Passeport ou carte d'identité en cours de validité." },
  { label: "Titre foncier ou attestation d'attribution", description: "Document prouvant la propriété du terrain." },
  { label: "Plan de bornage", description: "Plan établi par un géomètre." },
  { label: "Procuration signée", description: "Si Bayiri vous représente auprès des administrations." },
  { label: "Justificatif de domicile", description: "Facture ou attestation de moins de 3 mois." },
  { label: "Permis de construire", description: "S'il a déjà été obtenu." },
];

const STATUS = {
  demande: { label: "À fournir", cls: "bg-amber-50 text-amber-800 border border-amber-200" },
  fourni:  { label: "À vérifier", cls: "bg-sky-50 text-sky-800 border border-sky-200" },
  valide:  { label: "Validé", cls: "bg-emerald-50 text-emerald-800 border border-emerald-200" },
  refuse:  { label: "À refaire", cls: "bg-rose-50 text-rose-800 border border-rose-200" },
};

function RequestForm({ project, existing, onDone, onCancel }) {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [custom, setCustom] = useState({ label: "", description: "" });
  const [busy, setBusy] = useState(false);
  const taken = new Set([...existing.map(d => d.label), ...items.map(i => i.label)]);

  const add = (item) => setItems(list => [...list, { required: true, ...item }]);
  const send = async () => {
    const list = [...items, ...(custom.label.trim() ? [{ ...custom, required: true }] : [])];
    if (!list.length) return;
    setBusy(true);
    try {
      await projectsApi.requestDocuments(project.id, list);
      toast({ title: `${list.length} document${list.length > 1 ? "s" : ""} demandé${list.length > 1 ? "s" : ""}, le client est prévenu` });
      onDone();
    } catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  return (
    <div className="rounded-xl bg-[#F7F6F2] p-4 space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5A5A54] mb-2">Pièces courantes</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.filter(sg => !taken.has(sg.label)).map(sg => (
            <button key={sg.label} type="button" onClick={() => add(sg)}
              className="inline-flex items-center gap-1 rounded-full border border-[#DDDDD8] bg-white px-3 py-1.5 text-xs hover:border-[#111110]">
              <Plus className="w-3 h-3" />{sg.label}
            </button>
          ))}
        </div>
      </div>
      {items.length > 0 && (
        <ul className="space-y-1.5">
          {items.map((it, i) => (
            <li key={it.label} className="flex items-center gap-2 rounded-lg bg-white border border-[#EAEAE6] px-3 py-2 text-sm">
              <span className="flex-1 min-w-0">{it.label}</span>
              <label className="flex items-center gap-1.5 text-xs text-[#5A5A54]">
                <input type="checkbox" checked={it.required} onChange={() => setItems(l => l.map((x, j) => j === i ? { ...x, required: !x.required } : x))} />
                Obligatoire
              </label>
              <button type="button" aria-label="Retirer" onClick={() => setItems(l => l.filter((_, j) => j !== i))} className="p-1 text-[#5A5A54] hover:text-[#0A0A0A]"><X className="w-3.5 h-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="grid sm:grid-cols-2 gap-2">
        <Input className="bg-white" value={custom.label} onChange={e => setCustom(c => ({ ...c, label: e.target.value }))} placeholder="Autre document (ex. Certificat d'urbanisme)" />
        <Input className="bg-white" value={custom.description} onChange={e => setCustom(c => ({ ...c, description: e.target.value }))} placeholder="Précision pour le client (facultatif)" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>Annuler</Button>
        <Button size="sm" disabled={busy || (!items.length && !custom.label.trim())} onClick={send}>
          {busy ? "Envoi…" : "Demander au client"}
        </Button>
      </div>
    </div>
  );
}

function DocRow({ project, doc, isClient, canReview, isAdmin, reload }) {
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [refusing, setRefusing] = useState(false);
  const [note, setNote] = useState("");
  const st = STATUS[doc.status];

  const act = async (fn, msg) => {
    setBusy(true);
    try { await fn(); if (msg) toast({ title: msg }); setRefusing(false); await reload(); }
    catch (e) { toast({ title: e.message || "Erreur", variant: "destructive" }); }
    finally { setBusy(false); }
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return toast({ title: "Fichier trop lourd (20 Mo maximum)", variant: "destructive" });
    act(() => projectsApi.uploadDocument(project.id, doc.id, file), "Document envoyé à Bayiri pour vérification");
  };

  return (
    <li className="rounded-xl border border-[#EAEAE6] px-4 py-3 space-y-2">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{doc.label}{!doc.required && <span className="ml-2 text-xs font-normal text-[#5A5A54]">facultatif</span>}</p>
          {doc.description && <p className="text-xs text-[#5A5A54] mt-0.5">{doc.description}</p>}
          {doc.fileUrl && (
            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs underline underline-offset-2 mt-1 break-all">
              <ExternalLink className="w-3 h-3 shrink-0" />{doc.fileName || "Voir le fichier"}
            </a>
          )}
          {doc.status === "refuse" && doc.reviewNote && <p className="text-xs text-rose-800 mt-1">Motif : {doc.reviewNote}</p>}
        </div>
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${st.cls}`}>{st.label}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {isClient && doc.status !== "valide" && (
          <>
            <input ref={fileRef} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.heic,.doc,.docx" onChange={onFile} />
            <Button size="sm" variant={doc.status === "fourni" ? "outline" : "default"} disabled={busy} onClick={() => fileRef.current?.click()}>
              <Upload className="w-3.5 h-3.5 mr-1.5" />{busy ? "Envoi…" : doc.status === "fourni" ? "Remplacer le fichier" : "Déposer le fichier"}
            </Button>
          </>
        )}
        {canReview && doc.status === "fourni" && !refusing && (
          <>
            <Button size="sm" disabled={busy} onClick={() => act(() => projectsApi.updateDocument(project.id, doc.id, { status: "valide" }), "Document validé")}>
              <Check className="w-3.5 h-3.5 mr-1.5" />Valider
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => setRefusing(true)}><X className="w-3.5 h-3.5 mr-1.5" />Refuser</Button>
          </>
        )}
        {canReview && doc.status === "valide" && (
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => act(() => projectsApi.updateDocument(project.id, doc.id, { status: "fourni" }), "Validation annulée")}>Annuler la validation</Button>
        )}
        {isAdmin && (
          <Button size="sm" variant="ghost" className="ml-auto text-[#5A5A54]" disabled={busy}
            onClick={() => act(() => projectsApi.deleteDocument(project.id, doc.id), "Document retiré de la liste")}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      {refusing && (
        <div className="flex flex-wrap gap-2">
          <Input className="flex-1 min-w-[200px]" autoFocus value={note} onChange={e => setNote(e.target.value)} placeholder="Ce qui ne va pas (visible par le client)" />
          <Button size="sm" disabled={busy || !note.trim()} onClick={() => act(() => projectsApi.updateDocument(project.id, doc.id, { status: "refuse", reviewNote: note }), "Le client est invité à renvoyer le document")}>Envoyer</Button>
          <Button size="sm" variant="ghost" onClick={() => setRefusing(false)}>Annuler</Button>
        </div>
      )}
    </li>
  );
}

export default function DocumentsPanel({ project, user, reload }) {
  const [adding, setAdding] = useState(false);
  const docs = project.documents || [];
  const isAdmin = user?.role === "admin";
  const canReview = isAdmin || (user?.role === "agent" && project.agentId === user.id);
  const isClient = user?.role === "client" && project.clientId === user.id;
  const required = docs.filter(d => d.required);
  const done = required.filter(d => d.status === "valide").length;

  return (
    <section className="rounded-2xl border border-[#EAEAE6] bg-white">
      <header className="flex flex-wrap items-start gap-3 px-5 py-4 border-b border-[#F0EFEB]">
        <FileCheck2 className="w-5 h-5 mt-0.5 text-[#3A3A36] shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Documents à fournir</h3>
          <p className="text-xs text-[#5A5A54] mt-0.5">
            {required.length
              ? `${done} sur ${required.length} document${required.length > 1 ? "s" : ""} obligatoire${required.length > 1 ? "s" : ""} validé${done > 1 ? "s" : ""}. Tous doivent l'être avant l'envoi du contrat.`
              : "Pièces nécessaires au contrat, demandées par Bayiri et déposées par le client."}
          </p>
        </div>
        {canReview && !adding && <Button size="sm" onClick={() => setAdding(true)}><Plus className="w-3.5 h-3.5 mr-1" />Demander des documents</Button>}
      </header>
      <div className="p-5 space-y-4">
        {adding && <RequestForm project={project} existing={docs} onCancel={() => setAdding(false)} onDone={async () => { setAdding(false); await reload(); }} />}
        {docs.length === 0 && !adding && (
          <p className="text-sm text-[#5A5A54]">
            {canReview ? "Aucun document demandé. Listez ici les pièces dont vous avez besoin pour le contrat." : "Bayiri vous indiquera ici les documents à fournir pour préparer votre contrat."}
          </p>
        )}
        {docs.length > 0 && (
          <ul className="space-y-2">
            {docs.map(d => <DocRow key={d.id} project={project} doc={d} isClient={isClient} canReview={canReview} isAdmin={isAdmin} reload={reload} />)}
          </ul>
        )}
        {isClient && docs.some(d => d.status === "demande" || d.status === "refuse") && (
          <p className="text-xs text-[#5A5A54]">Formats acceptés : PDF, photo (JPG, PNG, HEIC) ou Word, 20 Mo maximum. Une photo nette prise au téléphone suffit.</p>
        )}
      </div>
    </section>
  );
}

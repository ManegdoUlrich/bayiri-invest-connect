import { normalizeStatus } from "@/lib/projectStatus";

// « Que faire maintenant ? » pour chaque rôle, à partir de l'état du projet.
// Renvoie { title, detail, tab, tone } : tab = onglet à ouvrir, tone = "action" (à vous) ou "wait" (en attente d'un autre).

const day = (d) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const hour = (d) => new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const eur = (n) => `${Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;
const plural = (n, s) => `${n} ${s}${n > 1 ? "s" : ""}`;

export function nextStep(project, user) {
  const status = normalizeStatus(project.status);
  const role = user?.role;
  const isAdmin = role === "admin";
  const isStaff = isAdmin || (role === "agent" && project.agentId === user.id);
  const docs = project.documents || [];
  const pays = project.payments || [];
  const upcoming = (project.meetings || []).find(m => m.status === "prevu" && new Date(m.scheduledAt) > new Date(Date.now() - 3 * 3600e3));
  const meetingDone = (project.meetings || []).some(m => m.status === "effectue");
  const docsToSend = docs.filter(d => d.status === "demande" || d.status === "refuse");
  const docsToCheck = docs.filter(d => d.status === "fourni");
  const requiredPending = docs.filter(d => d.required && d.status !== "valide");
  const toPay = pays.filter(p => ["a_payer", "en_retard"].includes(p.status));
  const toConfirm = pays.filter(p => p.status === "en_attente_validation");
  const construction = project.type === "construction";

  if (status === "termine") return { title: "Projet terminé", detail: "Les rapports et documents restent consultables.", tab: "reports", tone: "wait" };
  if (status === "annule") return { title: "Projet annulé", detail: null, tab: "timeline", tone: "wait" };

  /* ----- Client ----- */
  if (role === "client") {
    if (project.signatureStatus === "en_attente") return { title: "Signez votre contrat", detail: "Relisez-le puis signez en ligne, cela prend deux minutes.", tab: "contrat", tone: "action" };
    if (toPay.length) {
      const p = toPay[0];
      return { title: `Réglez : ${p.description || "paiement"} (${eur(p.amount)})`, detail: "Payez en ligne ou signalez votre virement depuis l'onglet Paiements.", tab: "payments", tone: "action" };
    }
    if (docsToSend.length) return { title: `Déposez ${plural(docsToSend.length, "document")}`, detail: "Bayiri en a besoin pour préparer votre contrat.", tab: "documents", tone: "action" };
    if (toConfirm.length) return { title: "Paiement en cours de vérification", detail: "Bayiri vous prévient dès réception des fonds.", tab: "payments", tone: "wait" };
    if (upcoming) return { title: `Rendez-vous ${day(upcoming.scheduledAt)} à ${hour(upcoming.scheduledAt)}`, detail: upcoming.location || "Les détails sont dans l'onglet Dossier.", tab: "dossier", tone: "wait" };
    switch (status) {
      case "soumis": case "accepte": case "prise_de_contact": case "en_discussion":
        return { title: "Bayiri vous contacte pour un premier rendez-vous", detail: "Vous recevrez une notification avec la date proposée.", tab: "dossier", tone: "wait" };
      case "dossier_besoins":
        return project.needsBrief
          ? { title: "Votre dossier de besoins est prêt", detail: "Relisez-le : il servira de cahier des charges à l'entreprise choisie.", tab: "dossier", tone: "action" }
          : { title: "Bayiri rédige votre dossier de besoins", detail: "Il résume ce qui a été dit en rendez-vous.", tab: "dossier", tone: "wait" };
      case "choix_partenaire":
        return (project.shortlist || []).length && !project.partnerId
          ? { title: "Choisissez votre entreprise", detail: "Comparez les entreprises proposées par Bayiri et retenez-en une.", tab: "dossier", tone: "action" }
          : { title: "Bayiri sélectionne des entreprises pour vous", detail: null, tab: "dossier", tone: "wait" };
      case "negociation":
        return { title: `${project.partner?.name || "L'entreprise"} prépare ses propositions`, detail: "Plans, devis et échéancier arrivent dans l'onglet Plans et devis. Vous êtes notifié à chaque proposition pour l'accepter ou demander une modification.", tab: "construction", tone: "wait" };
      case "contrat":
        return { title: "Bayiri prépare votre contrat", detail: "Il vous sera envoyé pour signature.", tab: "contrat", tone: "wait" };
      case "paiement":
        return { title: "Bayiri prépare votre demande de paiement", detail: null, tab: "payments", tone: "wait" };
      default:
        return { title: "Suivi en cours", detail: "Consultez les rapports et les photos du terrain.", tab: "reports", tone: "wait" };
    }
  }

  /* ----- Équipe Bayiri ----- */
  if (isStaff) {
    if (docsToCheck.length) return { title: `Vérifiez ${plural(docsToCheck.length, "document")} déposé${docsToCheck.length > 1 ? "s" : ""}`, detail: docsToCheck.map(d => d.label).join(", "), tab: "documents", tone: "action" };
    if (isAdmin && toConfirm.length) return { title: `Confirmez la réception de ${eur(toConfirm[0].amount)}`, detail: `${toConfirm[0].description || "Paiement"} signalé par le client. Vérifiez votre compte avant de confirmer.`, tab: "payments", tone: "action" };
    switch (status) {
      case "soumis": case "accepte": case "en_discussion":
        return upcoming
          ? { title: `Rendez-vous ${day(upcoming.scheduledAt)} à ${hour(upcoming.scheduledAt)}`, detail: "Marquez-le effectué après l'échange.", tab: "dossier", tone: "wait" }
          : { title: "Planifiez la prise de contact", detail: "Le client reçoit la date par notification, e-mail et WhatsApp.", tab: "dossier", tone: "action" };
      case "prise_de_contact":
        if (upcoming) return { title: `Rendez-vous ${day(upcoming.scheduledAt)} à ${hour(upcoming.scheduledAt)}`, detail: "Après l'échange, marquez-le effectué puis rédigez le dossier de besoins.", tab: "dossier", tone: "wait" };
        return meetingDone
          ? { title: "Rédigez le dossier de besoins", detail: "Synthèse du rendez-vous, puis passez à l'étape « Dossier de besoins ».", tab: "dossier", tone: "action" }
          : { title: "Planifiez le rendez-vous", detail: null, tab: "dossier", tone: "action" };
      case "dossier_besoins":
        if (!project.needsBrief) return { title: "Rédigez le dossier de besoins", detail: "Il sera transmis à l'entreprise choisie par le client.", tab: "dossier", tone: "action" };
        if (construction && !(project.shortlist || []).length) return { title: "Proposez 2 ou 3 entreprises", detail: "Gérez la sélection, puis passez à l'étape « Choix du partenaire ».", tab: "dossier", tone: "action" };
        return { title: "Passez à l'étape suivante", detail: "Le dossier est prêt.", tab: "dossier", tone: "action" };
      case "choix_partenaire":
        if (!(project.shortlist || []).length) return { title: "Proposez 2 ou 3 entreprises", detail: null, tab: "dossier", tone: "action" };
        return project.partnerId
          ? { title: "Passez à « Plans et devis »", detail: null, tab: "dossier", tone: "action" }
          : { title: "En attente du choix du client", detail: "Il compare les entreprises proposées.", tab: "dossier", tone: "wait" };
      case "negociation":
        if (!docs.length) return { title: "Demandez les documents du client", detail: "À faire pendant la négociation : ils sont obligatoires avant l'envoi du contrat.", tab: "documents", tone: "action" };
        return { title: `Négociation avec ${project.partner?.name || "l'entreprise"}`, detail: "Validez plan, devis et échéancier une fois acceptés par le client : le projet passe alors au contrat.", tab: "construction", tone: "wait" };
      case "contrat":
        if (!docs.length) return { title: "Demandez les documents du client", detail: "Obligatoires avant l'envoi du contrat.", tab: "documents", tone: "action" };
        if (requiredPending.length) return { title: `En attente de ${plural(requiredPending.length, "document")}`, detail: requiredPending.map(d => d.label).join(", "), tab: "documents", tone: "wait" };
        if (project.signatureStatus === "en_attente") return { title: "En attente de la signature du client", detail: null, tab: "contrat", tone: "wait" };
        return isAdmin
          ? { title: "Relisez le contrat et envoyez-le pour signature", detail: "Documents validés : le contrat peut partir.", tab: "contrat", tone: "action" }
          : { title: "Contrat en préparation par l'administrateur", detail: null, tab: "contrat", tone: "wait" };
      case "paiement":
        if (!isAdmin) return { title: "En attente du premier paiement", detail: null, tab: "timeline", tone: "wait" };
        if (!pays.length) return { title: "Créez la demande de paiement", detail: construction ? "Depuis l'échéancier validé, ou une demande libre." : "Montant, objet et date limite.", tab: "payments", tone: "action" };
        if (toPay.length) return { title: "En attente du paiement du client", detail: `${toPay[0].description || "Paiement"} : ${eur(toPay[0].amount)}. Si les fonds sont arrivés, confirmez la réception.`, tab: "payments", tone: "wait" };
        return { title: "Paiements à jour", detail: null, tab: "payments", tone: "wait" };
      default:
        return { title: "Suivi du chantier", detail: "Publiez les rapports et photos du terrain.", tab: "reports", tone: "action" };
    }
  }

  return { title: "Suivi du projet", detail: null, tab: "timeline", tone: "wait" };
}

// Étapes d'un projet : source unique pour l'admin, le client et les tableaux de bord

export const STATUS_LABELS = {
  brouillon: "Brouillon",
  soumis: "Demande soumise",
  accepte: "Dossier accepté",
  prise_de_contact: "Prise de contact",
  en_discussion: "En discussion",
  dossier_besoins: "Dossier de besoins",
  choix_partenaire: "Choix du partenaire",
  negociation: "Plans et devis",
  reunion_cadrage: "Plans et devis",
  recherche_bien: "Recherche de bien",
  selection_bien: "Sélection du bien",
  procuration: "Procuration",
  notaire: "Chez le notaire",
  contrat: "Contrat",
  paiement: "Paiement",
  reporting: "Suivi terrain",
  en_attente: "En attente",
  en_cours: "En cours",
  pause: "En pause",
  termine: "Terminé",
  annule: "Annulé",
};

export const statusLabel = (s) => STATUS_LABELS[s] || s;

// Parcours affichés au client (étape, titre, explication)
export const PIPELINES = {
  construction: [
    { status: "soumis",           label: "Demande soumise",      desc: "Votre demande a été transmise à l'équipe Bayiri." },
    { status: "prise_de_contact", label: "Prise de contact",     desc: "Un premier rendez-vous pour comprendre votre projet." },
    { status: "dossier_besoins",  label: "Dossier de besoins",   desc: "Bayiri formalise vos besoins dans un dossier." },
    { status: "choix_partenaire", label: "Choix du partenaire",  desc: "Vous choisissez l'entreprise parmi notre sélection." },
    { status: "negociation",      label: "Plans et devis",       desc: "Plans, devis et échéancier avec le partenaire." },
    { status: "contrat",          label: "Contrat",              desc: "Signature du contrat de prestation." },
    { status: "paiement",         label: "Paiement",             desc: "Mise en place du plan de financement." },
    { status: "reporting",        label: "Suivi chantier",       desc: "Rapports et photos du terrain." },
    { status: "termine",          label: "Terminé",              desc: "Votre projet est livré." },
  ],
  achat_immobilier: [
    { status: "soumis",           label: "Demande soumise",      desc: "Votre demande a été transmise à l'équipe Bayiri." },
    { status: "prise_de_contact", label: "Prise de contact",     desc: "Un premier rendez-vous pour comprendre vos critères." },
    { status: "dossier_besoins",  label: "Dossier de besoins",   desc: "Bayiri formalise vos critères dans un dossier." },
    { status: "recherche_bien",   label: "Recherche de bien",    desc: "L'agent recherche des biens correspondants." },
    { status: "selection_bien",   label: "Sélection du bien",    desc: "Un bien a été identifié et présenté." },
    { status: "procuration",      label: "Procuration",          desc: "Établissement de la procuration pour acte." },
    { status: "notaire",          label: "Chez le notaire",      desc: "Signature de l'acte authentique." },
    { status: "termine",          label: "Terminé",              desc: "Votre bien vous appartient." },
  ],
  default: [
    { status: "soumis",           label: "Demande soumise",      desc: "Votre demande a été transmise à l'équipe Bayiri." },
    { status: "prise_de_contact", label: "Prise de contact",     desc: "Un premier rendez-vous pour comprendre votre besoin." },
    { status: "dossier_besoins",  label: "Dossier de besoins",   desc: "Bayiri formalise votre besoin dans un dossier." },
    { status: "contrat",          label: "Contrat",              desc: "Signature du contrat." },
    { status: "paiement",         label: "Paiement",             desc: "Mise en place du financement." },
    { status: "reporting",        label: "Suivi",                desc: "Suivi actif du projet." },
    { status: "termine",          label: "Terminé",              desc: "Projet livré." },
  ],
};

export const pipelineFor = (type) => PIPELINES[type] || PIPELINES.default;

// Les anciens projets « réunion de cadrage » sont à l'étape Plans et devis
export const normalizeStatus = (s) => (s === "reunion_cadrage" ? "negociation" : s);

// Statuts proposés à l'admin, groupés
export const ADMIN_STATUS_GROUPS = [
  { label: "Démarrage", items: ["soumis", "accepte", "prise_de_contact", "en_discussion", "dossier_besoins"] },
  { label: "Construction", items: ["choix_partenaire", "negociation"] },
  { label: "Achat immobilier", items: ["recherche_bien", "selection_bien", "procuration", "notaire"] },
  { label: "Engagement", items: ["contrat", "paiement"] },
  { label: "Suivi", items: ["reporting", "en_cours", "en_attente", "pause", "termine"] },
  { label: "Autres", items: ["brouillon", "annule"] },
];

export const ACTIVE_STATUSES = [
  "soumis", "accepte", "prise_de_contact", "en_discussion", "dossier_besoins",
  "choix_partenaire", "negociation", "reunion_cadrage",
  "recherche_bien", "selection_bien", "procuration", "notaire",
  "contrat", "paiement", "reporting", "en_cours", "en_attente",
];

// Filtres simples pour le client
export const CLIENT_FILTERS = [
  { value: "demarrage", label: "Démarrage", statuses: ["brouillon", "soumis", "accepte", "prise_de_contact", "en_discussion", "dossier_besoins"] },
  { value: "preparation", label: "Préparation", statuses: ["choix_partenaire", "negociation", "reunion_cadrage", "recherche_bien", "selection_bien", "procuration", "notaire", "contrat", "paiement"] },
  { value: "suivi", label: "En cours", statuses: ["reporting", "en_cours", "en_attente", "pause"] },
  { value: "termine", label: "Terminés", statuses: ["termine", "annule"] },
];

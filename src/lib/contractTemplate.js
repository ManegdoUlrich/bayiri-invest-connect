// Modèle de contrat proposé à l'admin. Il le relit et l'adapte avant l'envoi pour signature :
// une fois envoyé, c'est le texte enregistré (et non ce modèle) que le client signe.

const eur = (n) => `${Number(n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} €`;
const day = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const FORMULES = {
  mensuel_engagement: "Mensuel avec engagement",
  mensuel_sans_engagement: "Mensuel sans engagement",
  forfait: "Forfait",
};
const MOYENS = { carte: "Carte bancaire", mobile_money: "Mobile Money" };

export function buildContract(project, { quote, schedule } = {}) {
  const p = project || {};
  const lieu = [p.address, p.city, p.country].filter(Boolean).join(", ");
  const lines = [];

  lines.push("CONTRAT DE PRESTATION DE SERVICES");
  lines.push("Bayiri Invest, accompagnement des investissements de la diaspora au Burkina Faso");
  lines.push("");
  lines.push("ENTRE LES PARTIES");
  lines.push("Bayiri Invest, ci-après « le Mandataire »");
  lines.push(`${p.client?.fullName || "Le client"}${p.client?.email ? ` (${p.client.email})` : ""}, ci-après « le Mandant »`);
  lines.push("");
  lines.push("ARTICLE 1. OBJET");
  lines.push(`Le présent contrat porte sur l'accompagnement et le suivi du projet « ${p.title || ""} »${lieu ? `, situé à ${lieu}` : ""}.`);
  if (p.partner?.name) lines.push(`Les travaux sont réalisés par l'entreprise partenaire ${p.partner.name}, choisie par le Mandant.`);
  lines.push("");

  if (quote) {
    lines.push("ARTICLE 2. MONTANT DES TRAVAUX");
    lines.push(`Devis validé (version ${quote.version}) : ${eur(quote.total)}.`);
    (quote.items || []).forEach(i => lines.push(`  - ${i.label} : ${i.quantity} ${i.unit || ""} x ${eur(i.unitPrice)}`.replace(/\s+x/, " x")));
    lines.push("");
  } else if (p.budget) {
    lines.push("ARTICLE 2. BUDGET");
    lines.push(`Budget prévisionnel communiqué par le Mandant : ${eur(p.budget)}.`);
    lines.push("");
  }

  lines.push("ARTICLE 3. MODALITÉS DE PAIEMENT");
  if (schedule?.installments?.length) {
    lines.push("Les règlements suivent l'échéancier validé :");
    schedule.installments.forEach(i => {
      const montant = quote ? ` soit ${eur((quote.total * i.percentage) / 100)}` : "";
      lines.push(`  - ${i.label} : ${i.percentage} %${montant}${i.dueDate ? `, au plus tard le ${day(i.dueDate)}` : ""}`);
    });
  } else {
    lines.push("Les règlements sont effectués à réception de chaque demande de paiement émise par Bayiri Invest.");
  }
  if (p.subscriptionType) lines.push(`Formule d'accompagnement : ${FORMULES[p.subscriptionType] || p.subscriptionType}.`);
  if (p.paymentMethod) lines.push(`Moyen de paiement : ${MOYENS[p.paymentMethod] || p.paymentMethod}.`);
  lines.push("Chaque paiement n'est considéré comme reçu qu'après confirmation écrite de Bayiri Invest sur la plateforme.");
  lines.push("");
  lines.push("ARTICLE 4. PRESTATIONS DE BAYIRI INVEST");
  lines.push("  1. Vérification des prestataires locaux et suivi de leurs engagements");
  lines.push("  2. Rapports de chantier réguliers avec photos datées et géolocalisées");
  lines.push("  3. Représentation du Mandant auprès des administrations locales si nécessaire");
  lines.push("  4. Supervision des paiements versés aux intervenants");
  lines.push("  5. Accès permanent à la plateforme de suivi");
  lines.push("");
  lines.push("ARTICLE 5. ENGAGEMENTS DU MANDANT");
  lines.push("Le Mandant fournit les documents demandés, règle les sommes dues aux échéances prévues et participe aux décisions importantes du projet.");
  lines.push("");
  lines.push("ARTICLE 6. DURÉE");
  lines.push(`Du ${p.startDate ? day(p.startDate) : "[date de début]"} au ${p.endDate ? day(p.endDate) : "[date de fin prévue]"}.`);
  lines.push("");
  lines.push("ARTICLE 7. SIGNATURE ÉLECTRONIQUE");
  lines.push("La signature électronique du présent contrat a la même valeur qu'une signature manuscrite, conformément au règlement eIDAS (UE) n° 910/2014 et à la législation applicable.");
  return lines.join("\n");
}

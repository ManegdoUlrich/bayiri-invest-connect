import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useLang } from "@/lib/LangContext";
import { ArrowLeft, ArrowRight, Linkedin, MapPin } from "lucide-react";

const G = "clamp(20px, 5vw, 60px)";
const WRAP = { maxWidth: 1200, margin: "0 auto", paddingLeft: G, paddingRight: G };

const t = {
  fr: {
    back: "Retour à l'accueil",
    label: "L'équipe",
    hero: "Une équipe ancrée sur le terrain",
    heroSub: "Voici qui nous sommes, ce que nous faisons, et les partenaires avec qui nous travaillons pour protéger vos investissements.",
    teamLabel: "Équipe dirigeante",
    teamSub: "Les fondateurs qui portent la vision Bayiri Invest au quotidien.",
    fieldLabel: "Partenaires clés",
    fieldSub: "Les experts qui sécurisent chaque étape de vos projets, du terrain à l'acte.",
    partnersLabel: "Entreprises partenaires",
    partnersSub: "Des entreprises sélectionnées pour leur rigueur et leur ancrage local. Notre réseau s'agrandit au fil des projets.",
    joinLabel: "Rejoindre l'équipe",
    joinTitle: "Vous voulez contribuer au développement de la diaspora ?",
    joinDesc: "Bayiri Invest recrute régulièrement des agents terrain, des juristes et des professionnels de l'immobilier. Si vous partagez nos valeurs, contactez-nous.",
    joinCta: "Envoyer une candidature",
    valuesCta: "Lire nos valeurs",
    valuesCtaSub: "Ce qui guide chacune de nos décisions.",
    team: [
      {
        initials: "MU",
        name: "Manegdo Ulrich DOAMBA",
        role: "Co-fondateur & Directeur Général",
        location: "Burkina Faso / Europe",
        bio: "Ulrich a fondé Bayiri Invest après avoir constaté le manque criant de solutions fiables pour les membres de la diaspora souhaitant investir au pays. Expert en développement commercial et en stratégie d'entreprise, il pilote la vision globale de la plateforme et les relations institutionnelles.",
        bio2: "Il est convaincu que la technologie, couplée à une présence terrain sérieuse, peut transformer radicalement l'expérience d'investissement à distance.",
        linkedin: null,
      },
      {
        initials: "AR",
        name: "Abdoul Razack OUATTARA",
        role: "Co-fondateur & Directeur des Opérations",
        location: "Ouagadougou, Burkina Faso",
        bio: "Abdoul Razack supervise l'ensemble des opérations terrain : coordination des agents certifiés, suivi de la qualité des rapports, gestion des relations avec les prestataires. Son ancrage local est ce qui permet à Bayiri Invest d'être réellement présent sur chaque chantier.",
        bio2: "Avec une expérience en gestion de projets dans le secteur immobilier burkinabè, il connaît les acteurs du marché, les contraintes réglementaires et les réalités du terrain.",
        linkedin: null,
      },
    ],
    field: [
      {
        initials: "MK",
        name: "Maître KAM",
        role: "Notaire",
        desc: "Authentifie les actes fonciers et les transferts de propriété, et sécurise chaque transaction conformément au droit burkinabè.",
      },
      {
        initials: "AD",
        name: "Alix DOAMBA",
        role: "Juriste, chargée des contrats",
        desc: "Rédige et révise les contrats d'investissement et veille à la protection des intérêts de nos clients à chaque étape du projet.",
      },
      {
        initials: "GO",
        name: "Gaoussou OUATTARA",
        role: "Expert en vente et achat de terrain",
        desc: "Identifie les terrains, vérifie leur situation foncière et accompagne les négociations d'achat et de vente.",
      },
    ],
    partners: [
      {
        label: "BTP",
        title: "Entreprise de construction",
        desc: "Gros œuvre, second œuvre et finitions pour les projets résidentiels et commerciaux. Devis détaillés et respect des délais.",
      },
      {
        label: "Ingénierie",
        title: "Bureau d'études techniques",
        desc: "Études de sol, plans de structure et suivi technique des chantiers pour garantir la solidité des ouvrages.",
      },
      {
        label: "Architecture",
        title: "Cabinet d'architecture",
        desc: "Conception des plans, dossiers de permis de construire et accompagnement du client de l'esquisse à la livraison.",
      },
    ],
  },
  en: {
    back: "Back to home",
    label: "The team",
    hero: "A team rooted on the ground",
    heroSub: "Here is who we are, what we do, and the partners we work with to protect your investments.",
    teamLabel: "Leadership team",
    teamSub: "The founders who carry the Bayiri Invest vision every day.",
    fieldLabel: "Key partners",
    fieldSub: "The experts who secure every step of your projects, from the land to the deed.",
    partnersLabel: "Partner companies",
    partnersSub: "Companies selected for their rigor and local grounding. Our network grows with every project.",
    joinLabel: "Join the team",
    joinTitle: "Want to contribute to diaspora development?",
    joinDesc: "Bayiri Invest regularly recruits field agents, lawyers and real estate professionals. If you share our values, get in touch.",
    joinCta: "Send an application",
    valuesCta: "Read our values",
    valuesCtaSub: "What guides each of our decisions.",
    team: [
      {
        initials: "MU",
        name: "Manegdo Ulrich DOAMBA",
        role: "Co-founder & CEO",
        location: "Burkina Faso / Europe",
        bio: "Ulrich founded Bayiri Invest after witnessing the glaring lack of reliable solutions for diaspora members wishing to invest back home. An expert in business development and corporate strategy, he drives the platform's overall vision and institutional relationships.",
        bio2: "He believes that technology, coupled with serious field presence, can radically transform the remote investment experience.",
        linkedin: null,
      },
      {
        initials: "AR",
        name: "Abdoul Razack OUATTARA",
        role: "Co-founder & COO",
        location: "Ouagadougou, Burkina Faso",
        bio: "Abdoul Razack oversees all field operations: coordination of certified agents, monitoring of report quality, management of contractor relationships. His local grounding is what allows Bayiri Invest to be genuinely present on every site.",
        bio2: "With experience in project management in the Burkinabè real estate sector, he knows the market players, regulatory constraints and field realities.",
        linkedin: null,
      },
    ],
    field: [
      {
        initials: "MK",
        name: "Maître KAM",
        role: "Notary",
        desc: "Authenticates land deeds and property transfers, and secures every transaction in line with Burkinabè law.",
      },
      {
        initials: "AD",
        name: "Alix DOAMBA",
        role: "Legal counsel, in charge of contracts",
        desc: "Drafts and reviews investment contracts and protects our clients' interests at every stage of the project.",
      },
      {
        initials: "GO",
        name: "Gaoussou OUATTARA",
        role: "Land sale and purchase expert",
        desc: "Identifies plots, checks their land title status and supports purchase and sale negotiations.",
      },
    ],
    partners: [
      {
        label: "Construction",
        title: "Construction company",
        desc: "Structural work, finishing and fit-out for residential and commercial projects. Detailed quotes and deadlines met.",
      },
      {
        label: "Engineering",
        title: "Engineering consultancy",
        desc: "Soil studies, structural plans and technical site supervision to guarantee sound construction.",
      },
      {
        label: "Architecture",
        title: "Architecture firm",
        desc: "Design, building permit applications and client support from first sketch to handover.",
      },
    ],
  },
};

function PersonCard({ person }) {
  return (
    <div style={{ background: "white", borderRadius: 20, border: "1px solid hsl(0,0%,91%)", overflow: "hidden" }}>
      {/* Photo placeholder */}
      <div style={{ background: "rgb(5,5,5)", height: 200, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <span style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 48, color: "rgba(255,255,255,0.15)" }}>{person.initials}</span>
        <div style={{ position: "absolute", bottom: 16, left: 20, display: "flex", alignItems: "center", gap: 6 }}>
          <MapPin style={{ width: 12, height: 12, color: "rgba(255,255,255,0.4)" }} />
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{person.location}</span>
        </div>
      </div>
      <div style={{ padding: "24px 28px" }}>
        <h3 style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "1.1rem", color: "rgb(5,5,5)", margin: "0 0 4px" }}>{person.name}</h3>
        <p style={{ fontSize: 13, color: "rgb(100,100,100)", fontWeight: 500, margin: "0 0 20px" }}>{person.role}</p>
        <p style={{ fontSize: 14, lineHeight: 1.75, color: "rgb(60,60,60)", margin: "0 0 12px" }}>{person.bio}</p>
        <p style={{ fontSize: 14, lineHeight: 1.75, color: "rgb(100,100,100)", margin: 0 }}>{person.bio2}</p>
        {person.linkedin && (
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 20, fontSize: 13, color: "rgb(5,5,5)", fontWeight: 500, textDecoration: "none" }}>
            <Linkedin style={{ width: 14, height: 14 }} /> LinkedIn
          </a>
        )}
      </div>
    </div>
  );
}

export default function Equipe() {
  const { lang } = useLang();
  const tx = t[lang] || t.fr;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ fontFamily: "var(--font-body)", minHeight: "100vh", background: "white" }}>

      {/* Nav légère */}
      <div style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(16px)", borderBottom: "1px solid hsl(0,0%,91%)" }}>
        <div style={{ ...WRAP, height: 60, display: "flex", alignItems: "center" }}>
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "rgb(80,80,80)", fontSize: 14, fontWeight: 500 }}>
            <ArrowLeft style={{ width: 16, height: 16 }} />
            {tx.back}
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="pg-hero" style={{
        position: "relative",
        paddingTop: 96,
        paddingBottom: 96,
        backgroundImage: "url(https://d8j0ntlcm91z4.cloudfront.net/user_3Ecsq627sStwKzm5HgcVNMBPKAy/hf_20261121_202615_2409aff1-df58-44bd-8485-ad9938d78b08.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}>
        {/* Overlay */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(100deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.36) 60%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ ...WRAP, position: "relative", zIndex: 1 }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.75)", margin: "0 0 16px" }}>{tx.label}</p>
          <h1 className="pg-title" style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "clamp(2.2rem, 3.6vw, 3.6rem)", letterSpacing: "-0.03em", lineHeight: 1.1, color: "white", margin: "0 0 20px", textShadow: "0 2px 24px rgba(0,0,0,0.25)" }}>
            {tx.hero}
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.75, color: "rgba(255,255,255,0.88)", margin: 0, maxWidth: 720 }}>
            {tx.heroSub}
          </p>
        </div>
      </section>

      {/* Équipe dirigeante */}
      <section className="pg-section" style={{ paddingTop: 100, paddingBottom: 100, background: "white" }}>
        <div style={{ ...WRAP }}>
          <div style={{ marginBottom: 56 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(100,100,100)", margin: "0 0 12px" }}>{tx.teamLabel}</p>
            <p style={{ fontSize: 17, lineHeight: 1.75, color: "rgb(80,80,80)", margin: 0 }}>{tx.teamSub}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: 20 }}>
            {tx.team.map(person => (
              <PersonCard key={person.name} person={person} />
            ))}
          </div>
        </div>
      </section>

      {/* Équipe terrain */}
      <section className="pg-section" style={{ paddingTop: 80, paddingBottom: 80, background: "rgb(248,248,248)" }}>
        <div style={{ ...WRAP }}>
          <div style={{ marginBottom: 48 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(100,100,100)", margin: "0 0 12px" }}>{tx.fieldLabel}</p>
            <p style={{ fontSize: 17, lineHeight: 1.75, color: "rgb(80,80,80)", margin: 0 }}>{tx.fieldSub}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: 16 }}>
            {tx.field.map(f => (
              <div key={f.name} style={{ background: "white", borderRadius: 20, border: "1px solid hsl(0,0%,91%)", padding: "32px 28px", display: "flex", gap: 20, alignItems: "flex-start" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgb(5,5,5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 15, color: "white", flexShrink: 0 }}>
                  {f.initials}
                </div>
                <div>
                  <h3 style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "1rem", color: "rgb(5,5,5)", margin: "0 0 4px" }}>{f.name}</h3>
                  <p style={{ fontSize: 12, color: "rgb(130,130,130)", fontWeight: 500, margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.08em" }}>{f.role}</p>
                  <p style={{ fontSize: 14, lineHeight: 1.75, color: "rgb(60,60,60)", margin: 0 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partenaires */}
      <section className="pg-section" style={{ paddingTop: 80, paddingBottom: 80, background: "white" }}>
        <div style={{ ...WRAP }}>
          <div style={{ marginBottom: 48 }}>
            <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(100,100,100)", margin: "0 0 12px" }}>{tx.partnersLabel}</p>
            <p style={{ fontSize: 17, lineHeight: 1.75, color: "rgb(80,80,80)", margin: 0 }}>{tx.partnersSub}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 12 }}>
            {tx.partners.map(p => (
              <div key={p.title} style={{ background: "rgb(248,248,248)", borderRadius: 20, border: "1px solid hsl(0,0%,91%)", padding: "32px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgb(140,140,140)" }}>{p.label}</span>
                <div>
                  <h4 style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "1.05rem", color: "rgb(5,5,5)", margin: "0 0 12px" }}>{p.title}</h4>
                  <p style={{ fontSize: 14, lineHeight: 1.75, color: "rgb(80,80,80)", margin: 0 }}>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recrutement */}
      <section className="pg-section" style={{ paddingTop: 80, paddingBottom: 80, background: "white", borderTop: "1px solid hsl(0,0%,91%)" }}>
        <div style={{ ...WRAP }}>
          <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(100,100,100)", margin: "0 0 16px" }}>{tx.joinLabel}</p>
          <h2 className="pg-title" style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "clamp(1.4rem, 2.2vw, 2.1rem)", letterSpacing: "-0.02em", lineHeight: 1.2, color: "rgb(5,5,5)", margin: "0 0 32px" }}>
            {tx.joinTitle}
          </h2>
          <div className="pg-stack-md" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            <div>
              <p style={{ fontSize: 16, lineHeight: 1.75, color: "rgb(80,80,80)", margin: "0 0 32px" }}>{tx.joinDesc}</p>
              <a href="/#contact" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgb(5,5,5)", color: "white", padding: "14px 24px", borderRadius: 10, textDecoration: "none", fontSize: 15, fontWeight: 600 }}>
                {tx.joinCta} <ArrowRight style={{ width: 16, height: 16 }} />
              </a>
            </div>
            <div style={{ background: "rgb(248,248,248)", borderRadius: 20, padding: "40px 36px", display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgb(100,100,100)", margin: "0 0 4px" }}>{tx.valuesCta}</p>
              <p style={{ fontSize: 16, lineHeight: 1.75, color: "rgb(60,60,60)", margin: "0 0 24px" }}>{tx.valuesCtaSub}</p>
              <Link to="/nos-valeurs" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "rgb(5,5,5)", fontSize: 15, fontWeight: 600, textDecoration: "none" }}>
                {tx.valuesCta} <ArrowRight style={{ width: 15, height: 15 }} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer minimal */}
      <div style={{ background: "rgb(5,5,5)", paddingTop: 32, paddingBottom: 32 }}>
        <div style={{ ...WRAP, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <img src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png" alt="Bayiri Invest" style={{ height: 32, objectFit: "contain" }} />
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", margin: 0 }}>
            {lang === "fr" ? "Bayiri Invest. Tous droits réservés." : "Bayiri Invest. All rights reserved."}
          </p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { projectsApi } from "@/api/projects";
import { ArrowLeft, MapPin } from "lucide-react";
import NegotiationPanel from "@/components/NegotiationPanel";

export default function PartnerProject() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    projectsApi.get(id).then(setProject).catch((e) => setError(e.message || "Projet introuvable"));
  }, [id]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/partner" className="inline-flex items-center gap-1.5 text-sm text-[#5A5A54] hover:text-[#0A0A0A]">
        <ArrowLeft className="w-4 h-4" />Mes projets
      </Link>

      {error && <div className="rounded-2xl border border-[#EAEAE6] bg-white p-8 text-center text-sm text-[#5A5A54]">{error}</div>}

      {project && (
        <>
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold" style={{ textWrap: "balance" }}>{project.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-[#5A5A54]">
              {(project.city || project.country) && (
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{[project.city, project.country].filter(Boolean).join(", ")}</span>
              )}
              {project.surface && <span>{project.surface} m²</span>}
              {project.budget > 0 && <span>Budget indicatif {Number(project.budget).toLocaleString("fr-FR")} €</span>}
            </div>
            {project.description && <p className="text-sm text-[#3A3A36] mt-3 max-w-2xl leading-relaxed whitespace-pre-wrap">{project.description}</p>}
          </div>
          {project.needsBrief && (
            <section className="rounded-2xl border border-[#EAEAE6] bg-white p-5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#5A5A54] font-semibold">Dossier de besoins du client</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap mt-2">{project.needsBrief}</p>
            </section>
          )}
          <NegotiationPanel projectId={project.id} />
        </>
      )}
    </div>
  );
}

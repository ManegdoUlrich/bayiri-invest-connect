import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { projectsApi } from "@/api/projects";
import { useAuth } from "@/lib/AuthContext";
import { MapPin, ChevronRight, FolderOpen } from "lucide-react";

const TYPE_LABEL = { construction: "Construction", terrain: "Terrain", achat_maison: "Achat de maison", autre: "Projet" };

export default function PartnerDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    projectsApi.list().then(setProjects).catch((e) => setError(e.message || "Erreur de chargement"));
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#5A5A54] font-semibold">Espace partenaire</p>
        <h1 className="text-2xl md:text-3xl font-heading font-bold mt-1" style={{ textWrap: "balance" }}>
          {user?.fullName ? `Bonjour, ${user.fullName}` : "Bonjour"}
        </h1>
        <p className="text-sm text-[#5A5A54] mt-2 max-w-xl">
          Les projets qui vous ont été confiés. Proposez vos plans, devis et échéanciers, le client vous répond ici et Bayiri valide la version finale.
        </p>
      </div>

      {error && <div className="rounded-2xl border border-[#EAEAE6] bg-white p-8 text-center text-sm text-[#5A5A54]">{error}</div>}

      {!projects && !error && (
        <div className="flex items-center justify-center h-40">
          <div className="w-7 h-7 border-4 border-[#EAEAE6] border-t-[#111110] rounded-full animate-spin" />
        </div>
      )}

      {projects?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#DDDDD8] p-12 text-center">
          <FolderOpen className="w-8 h-8 mx-auto mb-2 text-[#C9C9C2]" />
          <p className="text-sm text-[#5A5A54]">Aucun projet ne vous a encore été attribué.</p>
        </div>
      )}

      {projects?.length > 0 && (
        <div className="grid gap-3">
          {projects.map((p) => (
            <Link key={p.id} to={`/partner/projects/${p.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-[#EAEAE6] bg-white px-5 py-4 hover:border-[#C9C9C2] transition-colors">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5A5A54] font-semibold">{TYPE_LABEL[p.type] || "Projet"}</p>
                <p className="font-semibold truncate mt-0.5">{p.title}</p>
                {(p.city || p.country) && (
                  <p className="text-xs text-[#5A5A54] flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{[p.city, p.country].filter(Boolean).join(", ")}</p>
                )}
              </div>
              <ChevronRight className="w-4 h-4 text-[#5A5A54] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

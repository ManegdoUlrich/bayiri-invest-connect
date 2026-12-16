import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, ChevronLeft, ChevronRight, Download, Play, X } from "lucide-react";

// Lien de téléchargement : le navigateur ignore l'attribut « download » entre domaines,
// on demande donc au serveur d'envoyer le fichier en pièce jointe.
export function downloadUrl(url = "") {
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace("/upload/", "/upload/fl_attachment/");
  }
  if (url.includes("/api/files/")) return url + (url.includes("?") ? "&" : "?") + "download=1";
  return url;
}

export const isVideo = (m) => m?.mediaType === "video" || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(m?.url || "");

// Galerie des photos et vidéos d'un rapport, avec visionneuse plein écran.
export default function ReportMedia({ items = [] }) {
  const [index, setIndex] = useState(null);
  const open = index !== null;
  const current = open ? items[index] : null;
  const go = (d) => setIndex((i) => (i + d + items.length) % items.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); setIndex(null); }
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, items.length]);

  if (!items.length) return null;
  const single = items.length === 1;
  const nbVideos = items.filter(isVideo).length;
  const nbPhotos = items.length - nbVideos;
  const label = [nbPhotos && `${nbPhotos} photo${nbPhotos > 1 ? "s" : ""}`, nbVideos && `${nbVideos} vidéo${nbVideos > 1 ? "s" : ""}`].filter(Boolean).join(" · ");

  return (
    <div>
      <p className="font-semibold text-sm mb-2 flex items-center gap-2">
        <Camera className="w-4 h-4 text-primary" /> Photos et vidéos
        <span className="text-xs font-normal text-muted-foreground">({label})</span>
      </p>
      <div className={`grid gap-3 ${single ? "grid-cols-1" : items.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 lg:grid-cols-3"}`}>
        {items.map((m, i) => (
          <button
            key={m.id || i}
            type="button"
            onClick={() => setIndex(i)}
            className={`group relative rounded-xl overflow-hidden bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${single ? "h-[60vh] max-h-[640px]" : "aspect-[4/3]"}`}
            aria-label={`Agrandir ${isVideo(m) ? "la vidéo" : "la photo"} ${i + 1}`}
          >
            {isVideo(m) ? (
              <>
                <video src={m.url} preload="metadata" muted playsInline className="w-full h-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-11 h-11 rounded-full bg-black/60 flex items-center justify-center"><Play className="w-5 h-5 text-white fill-white" /></span>
                </span>
              </>
            ) : (
              <img src={m.url} alt={m.caption || ""} loading="lazy" className={`w-full h-full transition-transform ${single ? "object-contain" : "object-cover group-hover:scale-[1.03]"}`} />
            )}
            {m.caption && <span className="absolute bottom-0 inset-x-0 bg-black/55 text-white text-xs p-1.5 truncate text-left">{m.caption}</span>}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-2">Cliquez sur une image pour l'agrandir et la télécharger.</p>

      {open && current && createPortal(
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col pointer-events-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setIndex(null)}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-3 p-3 text-white" onClick={(e) => e.stopPropagation()}>
            <span className="text-sm text-white/80 truncate">{index + 1} / {items.length}{current.caption ? ` · ${current.caption}` : ""}</span>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={downloadUrl(current.url)}
                className="inline-flex items-center gap-2 rounded-lg bg-white text-black text-sm font-medium px-3 py-2 hover:bg-white/90"
              >
                <Download className="w-4 h-4" /> Télécharger
              </a>
              <button type="button" onClick={() => setIndex(null)} className="rounded-lg p-2 hover:bg-white/10" aria-label="Fermer">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 pb-4">
            {isVideo(current) ? (
              <video key={current.url} src={current.url} controls autoPlay playsInline className="max-w-full max-h-full rounded-lg" onClick={(e) => e.stopPropagation()} />
            ) : (
              <img src={current.url} alt={current.caption || ""} className="max-w-full max-h-full object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
            )}
            {items.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 hover:bg-white/25 p-3 text-white" aria-label="Précédent">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 hover:bg-white/25 p-3 text-white" aria-label="Suivant">
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

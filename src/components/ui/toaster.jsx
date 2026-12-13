import { X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// Messages de confirmation : fermeture automatique (4 s, 7 s pour les erreurs) ou par la croix
export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed z-[100] inset-x-0 bottom-0 flex flex-col items-center gap-2 p-4 sm:items-end sm:right-0 sm:left-auto sm:w-[420px]"
    >
      {toasts.map(({ id, title, description, action, variant, open }) => (
        <div
          key={id}
          role="status"
          className={cn(
            "pointer-events-auto relative w-full rounded-xl border px-4 py-3 pr-10 shadow-lg transition-all duration-300",
            open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
            variant === "destructive"
              ? "bg-[#FDF2F2] border-[#F1C9C9] text-[#8A1C1C]"
              : "bg-white border-[#EAEAE6] text-[#0A0A0A]"
          )}
        >
          {title && <p className="text-sm font-semibold leading-snug">{title}</p>}
          {description && <p className="text-sm opacity-80 mt-0.5">{description}</p>}
          {action}
          <button
            type="button"
            onClick={() => dismiss(id)}
            aria-label="Fermer"
            className="absolute right-2 top-2 rounded-md p-1.5 text-current opacity-60 hover:opacity-100 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

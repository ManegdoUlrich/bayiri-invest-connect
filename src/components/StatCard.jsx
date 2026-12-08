import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

const NEUTRAL = "bg-[#F0EFEB] text-[#3A3A36]";
const accentMap = {
  rose:  "bg-rose-500/10 text-rose-600",
};

export default function StatCard({ icon: Icon, label, value, subtitle, trend, color = "default", className }) {
  return (
    <div className={cn(
      "bg-card rounded-2xl p-5 border border-[#EAEAE6] shadow-[0_1px_4px_rgba(0,0,0,0.05)]",
      className
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-heading font-bold mt-1.5 text-foreground leading-none">{value}</p>
          {(subtitle || trend) && (
            <div className="flex items-center gap-2 mt-1.5">
              {trend && (
                <span className={cn(
                  "flex items-center gap-0.5 text-xs font-semibold",
                  trend.up ? "text-emerald-600" : "text-rose-500"
                )}>
                  {trend.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {trend.value}
                </span>
              )}
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", accentMap[color] || NEUTRAL)}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

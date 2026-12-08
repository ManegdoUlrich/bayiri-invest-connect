import { Outlet, Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import {
  LayoutDashboard, FolderOpen, Users, MapPin, FileText, CreditCard,
  Settings, LogOut, Menu, X, ChevronRight, Shield, CheckSquare, Camera, Handshake
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NotificationBell from "./NotificationBell";

function getNavItems(txNav) {
  return {
    client: [
      { path: "/dashboard",  icon: LayoutDashboard, label: txNav.dashboard },
      { path: "/projects",   icon: FolderOpen,      label: txNav.projects },
      { path: "/payments",   icon: CreditCard,      label: txNav.payments },
      { path: "/messages",   icon: FileText,        label: txNav.messages },
    ],
    agent: [
      { path: "/agent",          icon: LayoutDashboard, label: txNav.dashboard },
      { path: "/agent/missions", icon: MapPin,          label: txNav.missions },
      { path: "/agent/reports",  icon: FileText,        label: txNav.reports },
      { path: "/agent/photos",   icon: Camera,          label: txNav.photos },
      { path: "/agent/tasks",    icon: CheckSquare,     label: txNav.tasks },
    ],
    partner: [
      { path: "/partner",  icon: FolderOpen, label: txNav.partner_projects },
    ],
    admin: [
      { path: "/admin",           icon: LayoutDashboard, label: txNav.admin_dashboard },
      { path: "/admin/projects",  icon: FolderOpen,      label: txNav.admin_projects },
      { path: "/admin/clients",   icon: Users,           label: txNav.admin_clients },
      { path: "/admin/agents",    icon: MapPin,          label: txNav.admin_agents },
      { path: "/admin/payments",  icon: CreditCard,      label: txNav.admin_payments },
      { path: "/admin/reports",   icon: FileText,        label: txNav.admin_reports },
      { path: "/admin/contracts", icon: Shield,          label: txNav.admin_contracts },
      { path: "/admin/tasks",     icon: CheckSquare,     label: txNav.admin_tasks },
      { path: "/admin/partners",  icon: Handshake,       label: txNav.admin_partners },
    ],
  };
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { lang } = useLang();
  const txNav = translations[lang].nav;

  const role  = user?.role || "client";
  const items = getNavItems(txNav)[role] || getNavItems(txNav).client;
  const initials = user?.fullName?.split(" ").map(n => n[0]).join("").toUpperCase() || "?";

  const isActive = (path) => {
    if (path === "/dashboard" && role === "client") return location.pathname === "/dashboard";
    if (path === "/agent"     && role === "agent")  return location.pathname === "/agent";
    if (path === "/admin"     && role === "admin")  return location.pathname === "/admin";
    if (path === "/partner"   && role === "partner") return location.pathname.startsWith("/partner");
    return location.pathname.startsWith(path) && path !== "/" && path !== "/agent" && path !== "/admin";
  };

  return (
    <div className="min-h-screen flex bg-[#F7F6F2]">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Logo */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png"
              alt="Bayiri Invest"
              className="h-8 object-contain"
            />
          </Link>
          <button className="lg:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-5 mb-4">
          <span className="inline-flex items-center text-[9px] uppercase tracking-[0.18em] text-sidebar-foreground/50 font-semibold">
            {role === "client" ? txNav.client : role === "agent" ? txNav.agent : role === "partner" ? txNav.partner : txNav.admin}
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {items.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150
                  ${active
                    ? "bg-sidebar-accent text-sidebar-foreground font-semibold"
                    : "text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-foreground font-medium"
                  }
                `}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${active ? "text-sidebar-foreground" : "text-sidebar-foreground/45"}`} />
                <span>{item.label}</span>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sidebar-foreground" />}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-sidebar-accent transition-colors group">
            <Avatar className="w-8 h-8">
              {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
              <AvatarFallback className="bg-[#111110] text-white text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground truncate">{user?.fullName || "..."}</p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              title={txNav.logout}
              className="text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="sticky top-0 z-30 bg-[#F7F6F2]/85 backdrop-blur-xl border-b border-[#EAEAE6]">
          <div className="flex items-center justify-between px-4 lg:px-8 h-16">
            <div className="flex items-center gap-3 lg:hidden">
              <button className="text-foreground" aria-label="Menu" onClick={() => setSidebarOpen(true)}>
                <Menu className="w-6 h-6" />
              </button>
              <Link to="/"><img src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png" alt="Bayiri Invest" className="h-7 object-contain" /></Link>
            </div>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-3">
              <NotificationBell />
              <Link to="/settings">
                <Button variant="ghost" size="icon">
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

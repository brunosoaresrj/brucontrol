import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Menu,
  Search,
  LayoutDashboard,
  Laptop,
  Smartphone,
  Tablet,
  CreditCard,
  Users,
  UserCircle,
  Briefcase,
  LogOut,
  X,
  Ticket,
  Home,
  UserX,
} from "lucide-react";
import { useGlobalSearch, getGlobalSearchQueryKey } from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const SIDEBAR_BG = "linear-gradient(175deg, #4a6070 0%, #2d3e50 40%, #1e2d3d 100%)";
const HEADER_BG = "#1e2d3d";
const PAGE_BG = "#c8cdd2";

export function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAdmin, isSupport, isColaborador, isImpersonating, logout, stopImpersonation } = useAuth();
  const [location] = useLocation();

  const navItems: { href: string; label: string; icon: React.ElementType }[] = [];

  if (isColaborador && !isAdmin) {
    navItems.push({ href: "/portal", label: "Meus Equipamentos", icon: Home });
  } else {
    navItems.push({ href: "/", label: "Dashboard", icon: LayoutDashboard });
    navItems.push({ href: "/notebooks", label: "Notebooks", icon: Laptop });
    navItems.push({ href: "/smartphones", label: "Smartphones", icon: Smartphone });
    navItems.push({ href: "/tablets", label: "Tablets", icon: Tablet });
    navItems.push({ href: "/linhas", label: "Linhas", icon: CreditCard });
    navItems.push({ href: "/colaboradores", label: "Colaboradores", icon: Users });
    navItems.push({ href: "/executivos", label: "Area Executiva", icon: Briefcase });
  }

  if (isAdmin || isSupport) {
    navItems.push({ href: "/tickets", label: "Chamados", icon: Ticket });
  }

  if (isAdmin) {
    navItems.push({ href: "/usuarios", label: "Usuarios", icon: UserCircle });
  }

  const NavItems = ({ onSelect }: { onSelect?: () => void }) => (
    <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location === item.href;
        return (
          <Link key={item.href} href={item.href}>
            <div
              onClick={onSelect}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors"
              style={{
                background: isActive ? "rgba(255,255,255,0.18)" : "transparent",
                color: isActive ? "#fff" : "rgba(255,255,255,0.65)",
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.09)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "transparent";
              }}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.label}</span>
            </div>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-row" style={{ background: PAGE_BG }}>

      {/* MOBILE overlay sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full z-50 w-64 flex flex-col transition-transform duration-300 md:hidden`}
        style={{
          background: SIDEBAR_BG,
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
          <span className="font-bold text-lg tracking-tight text-white">BRUCONTROL</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-md transition-colors"
            style={{ color: "rgba(255,255,255,0.7)" }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavItems onSelect={() => setSidebarOpen(false)} />
      </aside>

      {/* DESKTOP static sidebar */}
      <aside
        className="hidden md:flex flex-col transition-all duration-300 overflow-hidden whitespace-nowrap"
        style={{
          background: SIDEBAR_BG,
          width: sidebarOpen ? 256 : 72,
          minWidth: sidebarOpen ? 256 : 72,
        }}
      >
        <div className="h-16 flex items-center px-3 border-b border-white/10">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-md flex-shrink-0 transition-colors"
            style={{ color: "rgba(255,255,255,0.75)" }}
          >
            <Menu className="h-5 w-5" />
          </button>
          <span
            className="font-bold text-lg tracking-tight text-white ml-2 overflow-hidden transition-all duration-300"
            style={{ width: sidebarOpen ? "auto" : 0, opacity: sidebarOpen ? 1 : 0 }}
          >
            BRUCONTROL
          </span>
        </div>
        <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors"
                  style={{
                    background: isActive ? "rgba(255,255,255,0.18)" : "transparent",
                    color: isActive ? "#fff" : "rgba(255,255,255,0.65)",
                  }}
                  title={!sidebarOpen ? item.label : undefined}
                  onMouseEnter={(e) => {
                    if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.09)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "transparent";
                  }}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span
                    className="transition-all duration-200 overflow-hidden"
                    style={{ width: sidebarOpen ? "auto" : 0, opacity: sidebarOpen ? 1 : 0 }}
                  >
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header */}
        <header
          className="h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30"
          style={{
            background: HEADER_BG,
            boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
          }}
        >
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-md md:hidden transition-colors"
              style={{ color: "rgba(255,255,255,0.75)" }}
            >
              <Menu className="h-5 w-5" />
            </button>
            {!isColaborador && <GlobalSearch />}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback style={{ background: "rgba(255,255,255,0.15)", color: "#fff" }}>
                  {user?.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-sm">
                <p className="font-medium leading-none text-white">{user?.name}</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>{user?.role}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-md transition-colors"
              style={{ color: "rgba(255,255,255,0.6)" }}
              title="Sair"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Impersonation Banner */}
        {isImpersonating && (
          <div
            className="flex items-center justify-between px-4 lg:px-8 py-2 text-sm font-medium"
            style={{ background: "#b45309", color: "#fff" }}
          >
            <div className="flex items-center gap-2">
              <UserX className="h-4 w-4 flex-shrink-0" />
              <span>
                Acessando como <strong>{user?.name}</strong> ({user?.role}) — visao simulada pelo administrador
              </span>
            </div>
            <button
              onClick={stopImpersonation}
              className="ml-4 px-3 py-1 rounded text-xs font-semibold border border-white/40 hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              Voltar para Admin
            </button>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function GlobalSearch() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  const { data: searchResults, isLoading } = useGlobalSearch(
    { q: debouncedQuery },
    { query: { enabled: debouncedQuery.length > 1, queryKey: getGlobalSearchQueryKey({ q: debouncedQuery }) } }
  );

  const navigateToResult = (type: string, _id: number) => {
    setOpen(false);
    setQuery("");
    switch (type) {
      case "notebook": setLocation("/notebooks"); break;
      case "smartphone": setLocation("/smartphones"); break;
      case "tablet": setLocation("/tablets"); break;
      case "line": setLocation("/linhas"); break;
      case "holder": setLocation("/colaboradores"); break;
      case "user": setLocation("/usuarios"); break;
      default: break;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "rgba(255,255,255,0.45)" }} />
          <input
            placeholder="Pesquisar equipamentos, pessoas..."
            className="w-full pl-9 pr-4 py-2 rounded text-sm outline-none focus:ring-1 focus:ring-white/30"
            style={{
              background: "rgba(20,35,50,0.7)",
              color: "#fff",
              border: "none",
            }}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.length > 1) setOpen(true);
              else setOpen(false);
            }}
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <ScrollArea className="max-h-80">
          {isLoading && (
            <div className="p-4 text-sm text-center text-muted-foreground">Buscando...</div>
          )}
          {!isLoading && searchResults && searchResults.results.length === 0 && (
            <div className="p-4 text-sm text-center text-muted-foreground">Nenhum resultado encontrado.</div>
          )}
          {!isLoading && searchResults && searchResults.results.length > 0 && (
            <div className="py-2">
              {searchResults.results.map((result, i) => (
                <div
                  key={`${result.type}-${result.id}-${i}`}
                  className="px-4 py-2 hover:bg-accent cursor-pointer flex flex-col"
                  onClick={() => navigateToResult(result.type, result.id)}
                >
                  <span className="text-sm font-medium">{result.label}</span>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>{result.sublabel}</span>
                    <span className="uppercase text-[10px] bg-secondary px-1.5 rounded">{result.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

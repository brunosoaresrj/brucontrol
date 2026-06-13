import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { ForceChangePassword } from "@/components/force-change-password";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Notebooks from "@/pages/notebooks";
import Smartphones from "@/pages/smartphones";
import Tablets from "@/pages/tablets";
import Linhas from "@/pages/linhas";
import Colaboradores from "@/pages/colaboradores";
import Executivos from "@/pages/executivos";
import Usuarios from "@/pages/usuarios";
import Tickets from "@/pages/tickets";
import Portal from "@/pages/portal";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRoute({
  component: Component,
  adminOnly = false,
  supportOrAdmin = false,
  colaboradorOnly = false,
}: {
  component: React.ComponentType;
  adminOnly?: boolean;
  supportOrAdmin?: boolean;
  colaboradorOnly?: boolean;
}) {
  const { token, user, isAdmin, isSupport, isColaborador, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen w-full items-center justify-center">Carregando...</div>;
  }

  if (!token || !user) {
    return <Redirect to="/login" />;
  }

  if (adminOnly && !isAdmin) return <Redirect to="/" />;
  if (supportOrAdmin && !isAdmin && !isSupport) return <Redirect to="/" />;
  if (colaboradorOnly && !isColaborador && !isAdmin) return <Redirect to="/" />;

  const needsPasswordChange = user.passwordChangeRequired === true;

  return (
    <Layout>
      {needsPasswordChange && <ForceChangePassword />}
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        {() => <ProtectedRoute component={Dashboard} />}
      </Route>
      <Route path="/notebooks">
        {() => <ProtectedRoute component={Notebooks} />}
      </Route>
      <Route path="/smartphones">
        {() => <ProtectedRoute component={Smartphones} />}
      </Route>
      <Route path="/tablets">
        {() => <ProtectedRoute component={Tablets} />}
      </Route>
      <Route path="/linhas">
        {() => <ProtectedRoute component={Linhas} />}
      </Route>
      <Route path="/colaboradores">
        {() => <ProtectedRoute component={Colaboradores} />}
      </Route>
      <Route path="/executivos">
        {() => <ProtectedRoute component={Executivos} />}
      </Route>
      <Route path="/usuarios">
        {() => <ProtectedRoute component={Usuarios} adminOnly />}
      </Route>
      <Route path="/tickets">
        {() => <ProtectedRoute component={Tickets} supportOrAdmin />}
      </Route>
      <Route path="/portal">
        {() => <ProtectedRoute component={Portal} colaboradorOnly />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;

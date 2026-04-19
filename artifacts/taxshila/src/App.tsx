import React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";

import Login from "@/pages/login";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminCases from "@/pages/admin-cases";
import AdminCaseNew from "@/pages/admin-case-new";
import AdminCaseDetail from "@/pages/admin-case-detail";
import AdminUsers from "@/pages/admin-users";
import AgentDashboard from "@/pages/agent-dashboard";
import AgentCaseDetail from "@/pages/agent-case-detail";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

// Protected route wrapper
const ProtectedRoute = ({ component: Component, allowedRole, ...rest }: any) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    // Redirect to login if not authenticated
    window.location.href = "/login";
    return null;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to appropriate dashboard if role doesn't match
    window.location.href = user.role === "admin" ? "/" : "/agent";
    return null;
  }

  return <Component {...rest} />;
};

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Admin Routes */}
      <Route path="/">
        {() => <ProtectedRoute component={AdminDashboard} allowedRole="admin" />}
      </Route>
      <Route path="/cases">
        {() => <ProtectedRoute component={AdminCases} allowedRole="admin" />}
      </Route>
      <Route path="/cases/new">
        {() => <ProtectedRoute component={AdminCaseNew} allowedRole="admin" />}
      </Route>
      <Route path="/cases/:id">
        {() => <ProtectedRoute component={AdminCaseDetail} allowedRole="admin" />}
      </Route>
      <Route path="/users">
        {() => <ProtectedRoute component={AdminUsers} allowedRole="admin" />}
      </Route>
      
      {/* Agent Routes */}
      <Route path="/agent">
        {() => <ProtectedRoute component={AgentDashboard} allowedRole="agent" />}
      </Route>
      <Route path="/agent/cases/:id">
        {() => <ProtectedRoute component={AgentCaseDetail} allowedRole="agent" />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

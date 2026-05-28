import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import NotFound from "@/pages/not-found";

import Layout from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Skills from "@/pages/skills";
import Habits from "@/pages/habits";
import Interview from "@/pages/interview";
import Projects from "@/pages/projects";
import Goals from "@/pages/goals";
import Applications from "@/pages/applications";
import Github from "@/pages/github";
import Analytics from "@/pages/analytics";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/skills" component={Skills} />
        <Route path="/habits" component={Habits} />
        <Route path="/interview" component={Interview} />
        <Route path="/projects" component={Projects} />
        <Route path="/goals" component={Goals} />
        <Route path="/applications" component={Applications} />
        <Route path="/github" component={Github} />
        <Route path="/analytics" component={Analytics} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

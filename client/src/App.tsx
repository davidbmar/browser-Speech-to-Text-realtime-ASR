import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Dashboard from "@/pages/dashboard";
import DocsPage from "@/pages/docs";
import StatsPage from "@/pages/stats";
import SessionsPage from "@/pages/sessions";
import GettingStartedPage from "@/pages/getting-started";
import ExamplesPage from "@/pages/examples";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/getting-started" component={GettingStartedPage} />
      <Route path="/examples" component={ExamplesPage} />
      <Route path="/docs" component={DocsPage} />
      <Route path="/stats" component={StatsPage} />
      <Route path="/sessions" component={SessionsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

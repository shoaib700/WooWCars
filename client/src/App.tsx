import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AdminDashboard from "@/pages/admin";
import PricingManagement from "@/pages/pricing";
import DriversVehiclesManagement from "@/pages/drivers-vehicles";
import DriverPortal from "@/pages/driver-portal";
import "@/lib/i18n"; // Initialize i18n
import { CurrencyProvider } from "@/lib/currency-context";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/pricing" component={PricingManagement} />
      <Route path="/admin/drivers-vehicles" component={DriversVehiclesManagement} />
      <Route path="/driver-portal" component={DriverPortal} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CurrencyProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </CurrencyProvider>
    </QueryClientProvider>
  );
}

export default App;

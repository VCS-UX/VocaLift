import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MobileNavigation from "@/components/layout/mobile-navigation";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Courses from "@/pages/courses";
import VocalAnatomyGuide from "@/pages/vocal-anatomy-guide";
import Admin from "@/pages/admin";
import Lesson from "@/pages/lesson";
import Community from "@/pages/community";
import GroupDetail from "@/pages/group";
import Pricing from "@/pages/pricing";
import Discord from "@/pages/discord";
import DiscordDemo from "@/pages/discord-demo";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="min-h-screen bg-black">
      <MobileNavigation />
      <main className="pt-20 pb-24">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/courses" component={Courses} />
          <Route path="/vocal-anatomy" component={VocalAnatomyGuide} />
          <Route path="/community" component={Community} />
          <Route path="/group/:id" component={GroupDetail} />
          <Route path="/pricing" component={Pricing} />
          <Route path="/discord" component={Discord} />
          <Route path="/discord-demo" component={DiscordDemo} />
          <Route path="/admin" component={Admin} />
          <Route path="/lesson/:lessonId" component={Lesson} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

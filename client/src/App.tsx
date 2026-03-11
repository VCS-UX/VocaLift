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
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="min-h-screen relative" style={{ background: 'var(--surface-0)' }}>
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="gradient-mesh absolute inset-0" />
        <div
          className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(139, 249, 245, 0.12) 0%, transparent 65%)',
            filter: 'blur(80px)',
            animation: 'ambient-drift-1 18s ease-in-out infinite',
          }}
        />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.1) 0%, transparent 65%)',
            filter: 'blur(80px)',
            animation: 'ambient-drift-2 22s ease-in-out infinite',
          }}
        />
        <div
          className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(239, 71, 111, 0.07) 0%, transparent 65%)',
            filter: 'blur(60px)',
            animation: 'ambient-drift-1 25s ease-in-out infinite reverse',
          }}
        />
      </div>
      <MobileNavigation />
      <main className="pt-20 pb-24 relative z-10">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/courses" component={Courses} />
          <Route path="/vocal-anatomy" component={VocalAnatomyGuide} />
          <Route path="/community" component={Community} />
          <Route path="/group/:id" component={GroupDetail} />
          <Route path="/pricing" component={Pricing} />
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

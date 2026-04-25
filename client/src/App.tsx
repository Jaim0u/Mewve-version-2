import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileLayout } from "@/components/layout/mobile-nav";
import { useAppStore } from "@/lib/store";

import NotFound from "@/pages/not-found";
import Onboarding from "@/pages/onboarding";
import Home from "@/pages/home";
import WorkoutPlan from "@/pages/workout-plan";
import ExerciseDetail from "@/pages/exercise-detail";
import LibraryExerciseDetail from "@/pages/library-exercise";
import Progress from "@/pages/progress";
import Settings from "@/pages/settings";
import Exercises from "@/pages/exercises";
import Hydration from "@/pages/hydration";

function Router() {
  const { state } = useAppStore();

  if (!state.profile.isOnboarded) {
    return (
      <Switch>
        <Route path="/onboarding" component={Onboarding} />
        <Route path="*">
          <Redirect to="/onboarding" />
        </Route>
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/workout" component={WorkoutPlan} />
      <Route path="/workout/:dayIndex" component={WorkoutPlan} />
      <Route path="/exercise/:dayId/:categoryName/:exerciseId" component={ExerciseDetail} />
      <Route path="/library-exercise/:exerciseId" component={LibraryExerciseDetail} />
      <Route path="/exercises" component={Exercises} />
      <Route path="/progress" component={Progress} />
      <Route path="/settings" component={Settings} />
      <Route path="/hydration" component={Hydration} />
      <Route path="/onboarding">
        <Redirect to="/" />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <MobileLayout>
          <Router />
        </MobileLayout>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
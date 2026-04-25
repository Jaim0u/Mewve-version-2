import { Link, useLocation } from "wouter";
import { Home, Trophy, PlayCircle, Dumbbell, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { ReactNode } from "react";

export function MobileLayout({ children }: { children: ReactNode }) {
  const { state } = useAppStore();
  const [location] = useLocation();

  // Don't show tabs on onboarding or specific exercise detail screens
  const hideTabs = !state.profile.isOnboarded || location.includes('/exercise/');

  return (
    <div className="flex justify-center items-start min-h-screen bg-neutral-100 sm:p-4 md:p-8">
      {/* Mobile constraint wrapper */}
      <div className="relative w-full h-[100dvh] sm:h-[844px] sm:max-w-[390px] bg-background sm:rounded-[40px] sm:shadow-2xl overflow-hidden flex flex-col border-border/50 sm:border-[8px]">
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto scroll-smooth pb-24">
          {children}
        </main>

        {/* Bottom Tab Navigation */}
        {!hideTabs && (
          <nav className="absolute bottom-0 left-0 right-0 h-20 bg-white/90 backdrop-blur-xl border-t border-primary/10 flex items-center justify-around px-4 pb-safe z-50">
            <TabItem icon={<Home size={24} />} label="Home" href="/" active={location === "/"} />
            <TabItem icon={<Trophy size={24} />} label="Progress" href="/progress" active={location === "/progress"} />
            
            {/* Center Start Button */}
            <div className="relative -top-6 flex justify-center items-center w-16">
              <Link href="/workout">
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center text-white shadow-soft transition-transform active:scale-95 border-4 border-background",
                  location === "/workout" ? "bg-primary-foreground" : "bg-primary"
                )}>
                  <PlayCircle size={32} className="ml-1" />
                </div>
              </Link>
            </div>
            
            <TabItem icon={<Dumbbell size={24} />} label="Exercises" href="/exercises" active={location === "/exercises"} />
            <TabItem icon={<Settings size={24} />} label="Settings" href="/settings" active={location === "/settings"} />
          </nav>
        )}
      </div>
    </div>
  );
}

function TabItem({ icon, label, href, active }: { icon: ReactNode; label: string; href: string; active: boolean }) {
  return (
    <Link href={href}>
      <div className="flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors">
        <div className={cn(
          "transition-all duration-300",
          active ? "text-primary-foreground scale-110" : "text-muted-foreground hover:text-primary"
        )}>
          {icon}
        </div>
        <span className={cn(
          "text-[10px] font-medium transition-colors",
          active ? "text-primary-foreground" : "text-muted-foreground"
        )}>
          {label}
        </span>
      </div>
    </Link>
  );
}
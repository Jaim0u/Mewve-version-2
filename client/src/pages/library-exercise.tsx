import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { ChevronLeft, Info, PlayCircle, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import catSquat from "@/assets/cat-squat.png";
import { EXERCISE_LIBRARY } from "@/lib/exerciseLibrary";

export default function LibraryExerciseDetail() {
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const [, setLocation] = useLocation();
  
  const [showTip, setShowTip] = useState(true);

  const exercise = EXERCISE_LIBRARY.find(e => e.id === exerciseId);
  if (!exercise) return <div className="p-6">Exercise not found</div>;

  return (
    <div className="flex flex-col min-h-[100dvh] bg-neutral-50 animate-in fade-in duration-300">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-border/50 px-6 py-4 flex items-center gap-4 shadow-sm">
        <button 
          onClick={() => setLocation("/exercises")}
          className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-neutral-200 transition-colors shrink-0"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
              <span className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider shrink-0">{exercise.category}</span>
          </div>
          <h1 className="font-display font-bold text-xl text-foreground mt-1 truncate">{exercise.name}</h1>
          <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider flex items-center gap-1 mt-0.5">
            {exercise.muscleGroup} • {exercise.equipmentType}
          </p>
        </div>
      </header>

      {/* Visual Demo Area */}
      <div className="w-full aspect-[4/3] bg-gradient-to-b from-primary/10 to-transparent relative flex flex-col items-center justify-center overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-white/40 z-0" />
        
        <div className="relative z-10 w-48 h-48 flex items-center justify-center">
           <div className="absolute inset-0 bg-primary/10 rounded-full blur-2xl animate-pulse" />
           <img 
             src={catSquat} 
             alt="Cat doing exercise" 
             className="w-full h-full object-contain transition-all duration-500 relative z-10 drop-shadow-sm animate-float" 
           />
        </div>
        
        <div className="absolute bottom-4 right-4 z-20">
          <a 
            href={exercise.videoLink || `https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.name + " exercise form tutorial")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/95 backdrop-blur shadow-soft px-4 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all text-foreground border border-primary/20"
          >
            <PlayCircle size={18} className="text-primary" />
            Watch Form
          </a>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6 flex-1 pb-32">
        {/* Setup Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-border/60 shadow-sm rounded-3xl p-5 text-center flex flex-col justify-center">
            <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Impact</div>
            <div className="font-display font-bold text-xl text-foreground">{exercise.impactLevel || "Moderate"}</div>
          </div>
          <div className="bg-white border border-border/60 shadow-sm rounded-3xl p-5 text-center flex flex-col justify-center">
            <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Suitable For</div>
            <div className="font-display font-bold text-xl text-foreground">{exercise.suitableFor || "All Levels"}</div>
          </div>
        </div>

        {/* Tips Toggle */}
        <div className="bg-white rounded-3xl shadow-sm border border-border/60 overflow-hidden mb-8">
          <button 
            onClick={() => setShowTip(!showTip)}
            className={cn(
              "w-full p-4 flex items-center justify-between text-left transition-colors",
              showTip ? "bg-primary/5 border-b border-primary/10" : "bg-white hover:bg-neutral-50"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                <Info size={16} />
              </div>
              <span className="font-bold text-foreground">Form & Technique</span>
            </div>
            <ChevronLeft size={20} className={cn("text-muted-foreground transition-transform duration-300", showTip ? "-rotate-90" : "rotate-180")} />
          </button>
          
          <div className={cn(
            "px-5 overflow-hidden transition-all duration-300 ease-in-out",
            showTip ? "max-h-[800px] py-5 opacity-100" : "max-h-0 py-0 opacity-0"
          )}>
            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-1">Beginner Tip</span>
                <p className="text-[15px] leading-relaxed text-foreground/90">{exercise.beginnerTip}</p>
              </div>

              {exercise.coachingCue && (
                <div className="flex gap-3 bg-secondary/30 p-4 rounded-2xl border border-secondary">
                  <MessageCircle size={20} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold text-foreground/60 uppercase tracking-wider block mb-0.5">Coaching Cue</span>
                    <p className="text-[14px] leading-relaxed text-foreground font-medium">{exercise.coachingCue}</p>
                  </div>
                </div>
              )}

              <div className="bg-orange-50/80 text-orange-900 p-4 rounded-2xl border border-orange-100/50 shadow-inner-soft">
                <span className="font-bold text-orange-700 text-[10px] uppercase tracking-wider block mb-1">Avoid this mistake</span> 
                <p className="font-medium text-[14px] leading-relaxed">{exercise.commonMistake}</p>
              </div>
              
              <div className="pt-4 border-t border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Substitute Exercise</span>
                  <p className="text-[14px] font-medium text-foreground/80">{exercise.substitute}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
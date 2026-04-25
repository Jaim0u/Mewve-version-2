import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useAppStore, Exercise, WorkoutDay } from "@/lib/store";
import { ChevronLeft, Info, Check, PlayCircle, Sparkles, CheckCircle2, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import catSquat from "@/assets/cat-squat.png";

export default function ExerciseDetail() {
  const { dayId, categoryName, exerciseId } = useParams<{ dayId: string; categoryName: keyof WorkoutDay; exerciseId: string }>();
  const [, setLocation] = useLocation();
  const { state, updateSet, updateExerciseNote } = useAppStore();
  
  const [showTip, setShowTip] = useState(true);
  const [justCompletedSet, setJustCompletedSet] = useState<string | null>(null);

  const plan = state.currentPlan;
  if (!plan) return null;

  const day = plan.days.find(d => d.id === dayId);
  if (!day) return null;

  const section = day[categoryName] as Exercise[];
  if (!section) return null;

  const exercise = section.find(e => e.id === exerciseId);
  if (!exercise) return null;
  
  const dayIndex = plan.days.findIndex(d => d.id === dayId);

  const handleCompleteSet = (setId: string, currentState: boolean) => {
    updateSet(day.id, exercise.id, setId, { completed: !currentState }, categoryName);
    if (!currentState) {
      setJustCompletedSet(setId);
      setTimeout(() => setJustCompletedSet(null), 1500);
    }
  };

  const allCompleted = exercise.setsData.every(s => s.completed);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-neutral-50 pb-32 animate-in fade-in duration-300">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-border/50 px-6 py-4 flex items-center gap-4 shadow-sm">
        <button 
          onClick={() => setLocation(`/workout/${dayIndex}`)}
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
             className={cn("w-full h-full object-contain transition-all duration-500 relative z-10 drop-shadow-sm", allCompleted ? "animate-soft-bounce scale-110" : "animate-float")} 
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

      <div className="px-6 py-6 space-y-6 flex-1">
        
        {/* Setup Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-border/60 shadow-sm rounded-3xl p-5 text-center flex flex-col justify-center">
            <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Target</div>
            <div className="font-display font-bold text-2xl text-primary-foreground">{exercise.reps}</div>
          </div>
          <div className="bg-white border border-border/60 shadow-sm rounded-3xl p-5 text-center flex flex-col justify-center">
            <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Rest</div>
            <div className="font-display font-bold text-2xl text-foreground">{exercise.restSuggestion}</div>
          </div>
        </div>

        {/* Notes Block */}
        <div className="bg-white rounded-3xl shadow-sm border border-border/60 overflow-hidden">
           <div className="p-4 bg-primary/5 border-b border-primary/10">
              <span className="font-bold text-sm text-foreground flex items-center gap-2">
                 📝 Personal Notes
              </span>
           </div>
           <textarea 
              value={exercise.notes || ""}
              onChange={(e) => {
                 updateExerciseNote(day.id, exercise.id, categoryName, e.target.value);
              }}
              placeholder="Add your notes here (e.g., used 15lb next time)..."
              className="w-full h-24 p-4 text-sm text-foreground bg-transparent resize-none focus:outline-none placeholder:text-muted-foreground/50"
           />
        </div>

        {/* Tips Toggle */}
        <div className="bg-white rounded-3xl shadow-sm border border-border/60 overflow-hidden">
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

        {/* Sets Logging */}
        <div className="pb-10">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="font-display font-bold text-xl">Log Sets</h3>
            <span className="text-xs font-bold text-muted-foreground bg-white px-3 py-1 rounded-full shadow-sm border border-border/50">
              {exercise.setsData.filter(s => s.completed).length} / {exercise.setsData.length} Done
            </span>
          </div>
          
          <div className="bg-white rounded-[32px] shadow-sm border border-border/60 overflow-hidden pb-2">
            <div className="grid grid-cols-[1fr_2fr_2fr_1.5fr] gap-2 px-6 py-4 bg-neutral-50/80 text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-center border-b border-border/40">
              <div className="text-left">Set</div>
              <div>{state.profile.weightUnit || 'lb'}</div>
              <div>Reps</div>
              <div></div>
            </div>
            
            <div className="divide-y divide-border/30">
              {exercise.setsData.map((set, idx) => (
                <div key={set.id} className={cn(
                  "grid grid-cols-[1fr_2fr_2fr_1.5fr] gap-3 px-6 py-4 items-center transition-colors relative overflow-hidden",
                  set.completed ? "bg-green-50/40" : ""
                )}>
                  {/* Celebration Sparkles removed */}
                  <div className="font-bold text-muted-foreground text-sm z-10">{idx + 1}</div>
                  
                  {/* Weight Input */}
                  <div className="relative z-10">
                    <input 
                      type="number" 
                      placeholder="-"
                      value={set.weight || ""}
                      onChange={(e) => updateSet(day.id, exercise.id, set.id, { weight: parseFloat(e.target.value) || null }, categoryName)}
                      className={cn(
                        "w-full h-12 sm:h-14 rounded-2xl text-center font-display font-bold text-lg sm:text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30",
                        set.completed ? "bg-transparent text-foreground/60" : "bg-secondary/40 text-foreground"
                      )}
                    />
                  </div>
                  
                  {/* Reps Input */}
                  <div className="relative z-10">
                    <input 
                      type="number" 
                      value={set.reps}
                      onChange={(e) => updateSet(day.id, exercise.id, set.id, { reps: parseInt(e.target.value) || 0 }, categoryName)}
                      className={cn(
                        "w-full h-12 sm:h-14 rounded-2xl text-center font-display font-bold text-lg sm:text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                        set.completed ? "bg-transparent text-foreground/60" : "bg-secondary/40 text-foreground"
                      )}
                    />
                  </div>
                  
                  {/* Complete Button */}
                  <div className="flex justify-end z-10">
                    <button 
                      onClick={() => handleCompleteSet(set.id, set.completed)}
                      className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm",
                        set.completed 
                          ? "bg-green-500 text-white shadow-green-200/50 scale-100" 
                          : "bg-white border-2 border-secondary text-muted-foreground hover:border-primary/50 active:scale-95"
                      )}
                    >
                      <Check size={20} strokeWidth={3} className={cn("transition-all duration-300", set.completed ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Floating Continue Action */}
      {allCompleted && (
          <div className="fixed bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-neutral-50 via-neutral-50/95 to-transparent pb-safe pt-12 z-20 animate-in slide-in-from-bottom-8">
            <div className="max-w-md mx-auto">
              <button onClick={() => setLocation(`/workout/${dayIndex}`)} className="w-full bg-foreground text-background h-14 rounded-2xl font-bold text-base shadow-xl shadow-foreground/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all">
                <CheckCircle2 size={20} />
                Continue Workout
              </button>
            </div>
          </div>
      )}
    </div>
  );
}
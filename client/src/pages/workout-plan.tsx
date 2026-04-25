import { useAppStore, Exercise } from "@/lib/store";
import { Link, useLocation, useParams } from "wouter";
import { ChevronLeft, CheckCircle2, Play, Dumbbell, Clock, Coffee } from "lucide-react";
import catCheer from "@/assets/cat-cheer.png";
import catSleeping from "@/assets/cat-sleeping.png";

export default function WorkoutPlan() {
  const { state, completeDay } = useAppStore();
  const [, setLocation] = useLocation();
  const params = useParams<{ dayIndex?: string }>();
  const dayIndex = params.dayIndex;
  
  const plan = state.currentPlan;

  if (!plan) return null;

  // Prioritize URL param, then current program day
  const displayDayIndex = dayIndex !== undefined ? parseInt(dayIndex) : plan.currentDayIndex;
  const day = plan.days[displayDayIndex];
  
  if (!day) return null;
  
  if (day.isRestDay) {
    return (
      <div className="flex flex-col h-[100dvh] bg-blue-50/30 animate-in fade-in duration-500 overflow-y-auto">
        <header className="bg-white px-6 pt-12 pb-8 rounded-b-[40px] shadow-sm z-10 relative border-b border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <button 
              onClick={() => setLocation("/")}
              className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-neutral-200 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-[10px] font-bold text-blue-500 tracking-widest uppercase bg-blue-50 px-3 py-1 rounded-full">Day {displayDayIndex + 1} • Rest & Recovery</span>
          </div>
          
          <div className="flex justify-between items-end mb-4">
            <div className="flex-1 pr-2">
              <h1 className="text-3xl font-display font-bold leading-tight text-foreground">{day.title}</h1>
              <p className="text-muted-foreground mt-2 text-sm">{day.description}</p>
            </div>
            <div className="w-20 h-20 relative shrink-0">
              <div className="absolute inset-0 bg-blue-200/50 rounded-full blur-md" />
              <img src={catSleeping} alt="Resting cat" className="w-full h-full object-contain relative z-10 animate-float" />
            </div>
          </div>
        </header>

        <main className="flex-1 px-6 pt-10 pb-40 flex flex-col items-center text-center justify-center max-w-sm mx-auto">
          <div className="w-24 h-24 bg-blue-100/50 rounded-full flex items-center justify-center shadow-inner-soft mb-6 p-4">
             <img src={catSleeping} alt="Rest" className="w-full h-full object-contain opacity-80" />
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">You earned this break.</h2>
          <p className="text-muted-foreground mb-8 text-[15px] leading-relaxed">
            Rest days are when your muscles actually rebuild and get stronger. Enjoy your day off!
          </p>

          <button 
            onClick={() => { completeDay(day.id); setLocation("/"); }}
            className="w-full bg-blue-600 text-white h-14 rounded-2xl font-bold text-lg shadow-md hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 mb-safe"
          >
            <CheckCircle2 size={20} />
            Mark Day as Complete
          </button>
        </main>
      </div>
    );
  }

  // Aggregate all exercises for completion logic
  const allExercises = [
    ...(day.warmUp || []),
    ...(day.mainLifts || []),
    ...(day.accessories || []),
    ...(day.coreFinishers || []),
    ...(day.cardio || [])
  ];

  const allCompleted = allExercises.every(ex => ex.setsData.every(s => s.completed));
  const completedExercisesCount = allExercises.filter(ex => ex.setsData.every(s => s.completed)).length;
  const progressPercent = Math.round((completedExercisesCount / allExercises.length) * 100) || 0;

  const firstExercise = allExercises[0];

  const Section = ({ title, exercises, categoryName }: { title: string, exercises: Exercise[], categoryName: string }) => {
    if (!exercises || exercises.length === 0) return null;
    
    return (
      <div className="mb-8">
        <h3 className="font-display font-bold text-lg mb-3 flex items-center gap-2 px-2 text-foreground">
          {title}
        </h3>
        <div className="space-y-3">
          {exercises.map((exercise, idx) => {
            const isCompleted = exercise.setsData.every(s => s.completed);

            return (
              <Link key={exercise.id} href={`/exercise/${day.id}/${categoryName}/${exercise.id}`}>
                <div className={`bg-white p-4 rounded-3xl shadow-sm border ${isCompleted ? 'border-green-200 bg-green-50/30' : 'border-border/60 hover:border-primary/40 shadow-soft hover:-translate-y-0.5'} flex items-center gap-4 group transition-all duration-300 cursor-pointer`}>
                  <div className="flex-1 py-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-bold text-[17px] leading-tight ${isCompleted ? 'text-foreground/60' : 'text-foreground'}`}>{exercise.name}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-2">
                      <span className="font-bold bg-secondary/80 px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider text-foreground/70">{exercise.equipmentType}</span>
                      <span className="font-medium text-xs">{exercise.sets} sets × {exercise.reps}</span>
                    </div>
                    {exercise.notes && (
                      <div className="mt-2 text-[11px] text-muted-foreground/80 bg-secondary/30 px-2.5 py-2 rounded-lg line-clamp-2 leading-snug border border-border/30">
                        <span className="font-bold mr-1">📝 Notes:</span>
                        {exercise.notes}
                      </div>
                    )}
                  </div>
                  
                  {/* Status Icon */}
                  <div className="shrink-0 mr-1">
                    {isCompleted ? (
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-500 animate-in zoom-in duration-300 shadow-inner">
                        <CheckCircle2 size={24} strokeWidth={3} />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/5 border-2 border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white group-hover:scale-105 transition-all duration-300">
                        <Play size={20} fill="currentColor" className="ml-0.5" />
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    );
  };

  const handleCompleteWorkout = () => {
      completeDay(day.id);
      setLocation("/");
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-neutral-50 animate-in fade-in duration-500 overflow-y-auto pb-safe">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-8 rounded-b-[40px] shadow-sm z-10 relative border-b border-border/50">
        <div className="flex items-center gap-3 mb-6">
          <button 
            onClick={() => setLocation("/")}
            className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-neutral-200 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-[10px] font-bold text-primary tracking-widest uppercase bg-primary/10 px-3 py-1 rounded-full">Day {displayDayIndex + 1} • {plan.name}</span>
        </div>
        
        <div className="flex justify-between items-end mb-4">
          <div className="flex-1 pr-2">
            <h1 className="text-3xl font-display font-bold leading-tight text-foreground">{day.title}</h1>
            <p className="text-muted-foreground mt-2 text-sm">{day.description}</p>
          </div>
          <div className="w-20 h-20 relative shrink-0">
            <div className="absolute inset-0 bg-primary/10 rounded-full blur-md" />
            <img src={catCheer} alt="Cheering cat" className="w-full h-full object-contain relative z-10 animate-float" />
          </div>
        </div>

        <div className="flex gap-4 mt-2 mb-6 text-sm font-bold text-foreground/70">
            <div className="flex items-center gap-1"><Clock size={16} className="text-primary"/> {day.estimatedTime}</div>
            <div className="flex items-center gap-1"><Dumbbell size={16} className="text-primary"/> {day.planType}</div>
        </div>
        
        {/* Progress Bar */}
        <div className="bg-secondary/30 rounded-2xl p-4 border border-border/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-foreground/80">Session Progress</span>
            <span className="text-sm font-bold text-primary">{completedExercisesCount}/{allExercises.length}</span>
          </div>
          <div className="h-3 bg-white rounded-full overflow-hidden border border-border/50 shadow-inner-soft">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      {/* Exercises List - Sectioned */}
      <main className="flex-1 px-4 sm:px-6 pt-8 pb-32 overflow-y-auto">
        <Section title="1. Warm-Up" exercises={day.warmUp} categoryName="warmUp" />
        <Section title="2. Main Lifts" exercises={day.mainLifts} categoryName="mainLifts" />
        <Section title="3. Accessories" exercises={day.accessories} categoryName="accessories" />
        <Section title="4. Core & Finishers" exercises={day.coreFinishers} categoryName="coreFinishers" />
        <Section title="5. Cardio" exercises={day.cardio} categoryName="cardio" />
      </main>

      {/* Sticky Bottom Action */}
      {!allCompleted && firstExercise && (
        <div className="fixed bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-neutral-50 via-neutral-50/95 to-transparent pb-safe pt-12 z-20 pointer-events-none">
          <div className="pointer-events-auto max-w-md mx-auto">
            <Link href={`/exercise/${day.id}/warmUp/${firstExercise.id}`}>
              <button className="w-full bg-foreground text-background h-14 rounded-2xl font-bold text-base shadow-xl shadow-foreground/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all">
                <Play size={18} fill="currentColor" />
                Start Workout
              </button>
            </Link>
          </div>
        </div>
      )}
      
      {allCompleted && (
        <div className="fixed bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-neutral-50 via-neutral-50/95 to-transparent pb-safe pt-12 z-20 animate-in slide-in-from-bottom-8 pointer-events-none">
          <div className="pointer-events-auto max-w-md mx-auto">
              <button onClick={handleCompleteWorkout} className="w-full bg-primary text-primary-foreground h-14 rounded-2xl font-bold text-base shadow-xl shadow-primary/30 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all animate-soft-bounce">
                <CheckCircle2 size={20} />
                Finish & Save Workout
              </button>
          </div>
        </div>
      )}
    </div>
  );
}
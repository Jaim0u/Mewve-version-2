import { useState } from "react";
import { Search, Filter, PlayCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EXERCISE_LIBRARY } from "@/lib/exerciseLibrary";
import catSquat from "@/assets/cat-squat.png";
import { Link } from "wouter";

export default function Exercises() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const categories = ["All", "Lower Body", "Upper Body", "Core", "Cardio"];

  const filteredExercises = EXERCISE_LIBRARY.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    if (filter === "All") return matchesSearch;
    if (filter === "Lower Body") return matchesSearch && (ex.muscleGroup.includes("Glutes") || ex.muscleGroup.includes("Legs") || ex.muscleGroup.includes("Quads") || ex.muscleGroup.includes("Hamstrings"));
    if (filter === "Upper Body") return matchesSearch && (ex.muscleGroup.includes("Back") || ex.muscleGroup.includes("Chest") || ex.muscleGroup.includes("Shoulders") || ex.muscleGroup.includes("Biceps") || ex.muscleGroup.includes("Triceps") || ex.muscleGroup.includes("Delts"));
    if (filter === "Core") return matchesSearch && (ex.muscleGroup.includes("Core") || ex.muscleGroup.includes("Abs"));
    if (filter === "Cardio") return matchesSearch && ex.muscleGroup.includes("Cardio");
    return matchesSearch;
  });

  return (
    <div className="flex flex-col h-[100dvh] bg-neutral-50 pb-20 animate-in fade-in duration-500">
      <header className="px-6 pt-12 pb-4 bg-white z-10 relative border-b border-border/50 shadow-sm">
        <h1 className="text-3xl font-display font-bold mb-2">Exercise Library</h1>
        <p className="text-muted-foreground mb-6">Explore forms, tips, and tutorials.</p>
        
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input 
            placeholder="Search exercises..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-12 rounded-2xl bg-secondary/50 border-transparent shadow-none"
          />
          <button className="absolute right-4 top-1/2 -translate-y-1/2 text-primary">
            <Filter size={20} />
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-6 px-6">
            {categories.map(cat => (
                <button 
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-colors ${filter === cat ? 'bg-foreground text-background shadow-sm' : 'bg-secondary text-muted-foreground hover:bg-neutral-200'}`}
                >
                    {cat}
                </button>
            ))}
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 pt-6 pb-24 overflow-y-auto space-y-4">
        {filteredExercises.length === 0 ? (
          <div className="text-center text-muted-foreground mt-10">No exercises found for "{search}".</div>
        ) : (
          filteredExercises.map(exercise => (
            <Link key={exercise.id} href={`/library-exercise/${exercise.id}`}>
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-border/40 flex items-center gap-4 group hover:border-primary/30 transition-colors cursor-pointer">
                <div className="w-16 h-16 bg-secondary/60 rounded-2xl p-2 flex items-center justify-center shrink-0">
                  <img src={catSquat} alt={exercise.name} className="w-full h-full object-contain opacity-80 group-hover:scale-110 transition-transform" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground text-[16px] leading-tight mb-1 truncate">{exercise.name}</h3>
                  <div className="flex items-center gap-2 truncate">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">{exercise.muscleGroup}</p>
                      <span className="w-1 h-1 rounded-full bg-border shrink-0"></span>
                      <p className="text-[11px] font-medium text-muted-foreground truncate">{exercise.equipmentType}</p>
                  </div>
                </div>
                
                <button className="shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <PlayCircle size={20} />
                </button>
              </div>
            </Link>
          ))
        )}
      </main>
    </div>
  );
}
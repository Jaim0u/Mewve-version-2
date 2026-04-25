import { UserProfile, WorkoutPlan, WorkoutDay, Exercise, WorkoutSet, PersonalisationTrace } from "../store";
import { EXERCISE_LIBRARY, ExerciseDef } from "../exerciseLibrary";

// Seeded random for controlled variety
function hashString(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

function seededRandom(seed: number) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
}

// Helper to find exercise safely
const getEx = (id: string): ExerciseDef => {
  const ex = EXERCISE_LIBRARY.find(e => e.id === id);
  if (!ex) {
      console.warn(`Exercise ${id} not found, falling back to basic`);
      return EXERCISE_LIBRARY[0];
  }
  return ex;
};

// Filter pool based on profile constraints
const filterPoolByConstraints = (pool: ExerciseDef[], profile: UserProfile): ExerciseDef[] => {
  return pool.filter(ex => {
    // Level Filtering
    if (profile.level === "Complete Beginner" && ex.suitableFor === "Advanced") return false;
    if (profile.level === "Some Experience" && ex.suitableFor === "Advanced") return false;
    
    // Style Filtering
    if (profile.style === "Machine Only") {
      return ex.equipmentType.includes("Machine") || ex.equipmentType.includes("Cable") || ex.equipmentType === "Bodyweight" || ex.equipmentType.includes("Cardio");
    }
    if (profile.style === "Dumbbells Only") {
      return ex.equipmentType.includes("Dumbbell") || ex.equipmentType === "Bodyweight" || ex.equipmentType === "Bands" || ex.equipmentType.includes("Cardio");
    }
    if (profile.style === "Simple & Quick") {
        if (ex.equipmentType.includes("Barbell") || ex.suitableFor === "Advanced") return false;
    }
    return true;
  });
};

// Find suitable exercise from pool deterministically
const findBestFit = (ids: string[], profile: UserProfile, seed: number): ExerciseDef => {
  const candidates = ids.map(id => EXERCISE_LIBRARY.find(e => e.id === id)).filter(Boolean) as ExerciseDef[];
  let valid = filterPoolByConstraints(candidates, profile);
  
  if (valid.length === 0 && candidates.length > 0) valid = candidates; // fallback
  if (valid.length === 0) return getEx(ids[0]); // extreme fallback
  
  // Pick deterministically based on seed
  const index = Math.floor(seededRandom(seed) * valid.length);
  return valid[index];
};

const mapToWorkoutEx = (exDef: ExerciseDef, sets: number, reps: string, seed: number): Exercise => {
  return {
    ...exDef,
    sets,
    reps,
    setsData: Array.from({ length: sets }).map((_, i) => ({
      id: `set_${seed}_${i}`,
      reps: parseInt(reps.split("-")[0]) || 10,
      weight: null,
      completed: false
    }))
  };
};

// Time estimation model
const estimateTime = (warmUp: Exercise[], main: Exercise[], acc: Exercise[], core: Exercise[], cardio: Exercise[]) => {
    let totalMins = 0;
    
    // Warmup
    warmUp.forEach(ex => {
        if (ex.reps.includes("mins")) totalMins += parseInt(ex.reps);
        else totalMins += 2; // ~2 mins per mobility exercise
    });
    
    // Main lifts: (sets * 1 min execution) + (sets * 1.5 min rest)
    main.forEach(ex => { totalMins += (ex.sets * 1) + (ex.sets * 1.5); });
    
    // Accessories: (sets * 1 min execution) + (sets * 1 min rest)
    acc.forEach(ex => { totalMins += (ex.sets * 1) + (ex.sets * 1); });
    
    // Core: (sets * 0.75 min) + (sets * 0.75 min rest)
    core.forEach(ex => { totalMins += (ex.sets * 0.75) + (ex.sets * 0.75); });
    
    // Cardio
    cardio.forEach(ex => {
        if (ex.reps.includes("mins")) totalMins += parseInt(ex.reps);
        else totalMins += 15;
    });
    
    return Math.round(totalMins);
};

export function generateDeterministicPlan(profile: UserProfile): WorkoutPlan {
  const seedBase = hashString(`${profile.name}_${profile.ageGroup}_${profile.level}_${profile.goal}_${profile.focus}_${profile.frequency}_${profile.style}_${profile.duration}_${profile.cardio}`);
  let currentSeed = seedBase;

  const trace: PersonalisationTrace = {
      inputsUsed: [profile.ageGroup, profile.level, profile.goal, profile.focus, profile.frequency, profile.duration, profile.style, profile.cardio],
      adjustments: [],
      computedTargets: { volumeTarget: "Moderate", cardioMinutes: 0, effortTarget: "2-3 RIR" }
  };

  // 1. Age Group Rules
  let warmUpTime = 5;
  let useLowImpactCardio = false;
  if (profile.ageGroup === "45~54" || profile.ageGroup === "≥55") {
      warmUpTime = 10;
      useLowImpactCardio = true;
      trace.adjustments.push("Older age bracket: increased warm-up to 10 mins, prefer low-impact cardio, conservative effort targets.");
      trace.computedTargets.effortTarget = "3-4 RIR (Leave 3-4 reps in the tank)";
  } else {
      trace.adjustments.push("Under 45 bracket: standard 5 min warm-up, standard effort targets.");
      trace.computedTargets.effortTarget = profile.level === "Complete Beginner" ? "2-3 RIR" : "1-2 RIR (Push close to failure)";
  }

  // 2. Experience Level Rules
  if (profile.level === "Complete Beginner") {
      trace.adjustments.push("Beginner: reduced total exercises, simplified movements, longer rest periods.");
      trace.computedTargets.volumeTarget = "Low-Moderate (Skill focus)";
  } else if (profile.level === "Some Experience") {
      trace.adjustments.push("Some Experience: standard volume, moderate movement variety.");
  } else {
      trace.adjustments.push("Comfortable: higher volume, advanced movement patterns permitted.");
      trace.computedTargets.volumeTarget = "High (Hypertrophy focus)";
  }

  // 3. Duration & Goal Scaling
  let targetMins = parseInt(profile.duration) || 45;
  let mainLiftSets = profile.level === "Complete Beginner" ? 2 : 3;
  let accessoryCount = profile.duration === "30 mins" ? 1 : profile.duration === "60 mins+" ? 3 : 2;
  
  if (profile.duration === "60 mins+" && profile.level !== "Complete Beginner") mainLiftSets = 4;
  
    let cardioMins = 0;
    if (profile.goal === "Lose Weight") {
        cardioMins = targetMins === 30 ? 10 : targetMins === 45 ? 15 : 20;
        trace.adjustments.push(`Weight loss goal: integrated ${cardioMins} mins structured cardio into sessions to increase energy expenditure.`);
    } else if (profile.goal === "Feel Healthier") {
        cardioMins = 10;
        trace.adjustments.push(`Health goal: added 10 mins moderate cardio for cardiovascular health.`);
    } else {
        trace.adjustments.push("Muscle focus: prioritised resistance training volume over cardio.");
    }
    
    if (profile.cardio === "None") {
        cardioMins = 0;
        trace.adjustments.push("Cardio preference 'None': completely removed direct cardio blocks.");
    } else if (profile.cardio === "Heavy") {
        cardioMins = Math.min(30, cardioMins + 10);
        trace.adjustments.push("Cardio preference 'Heavy': increased cardio duration and intensity.");
    }
  
  trace.computedTargets.cardioMinutes = cardioMins * parseInt(profile.frequency);

  // Preferred Cardio
  let cardioIds = ["ca_1", "ca_3", "ca_4"]; // Treadmill, Bike, Elliptical
  if (useLowImpactCardio) cardioIds = ["ca_3", "ca_4"]; // Bike, Elliptical
  if (profile.cardio === "Heavy") cardioIds = ["ca_2"]; // Stair Machine

  // Style overrides
  if (profile.style === "Simple & Quick") {
      accessoryCount = Math.max(0, accessoryCount - 1);
      trace.adjustments.push("Simple & Quick style: reduced accessory count for faster completion.");
  }

  // Construct Day Templates
  const createDay = (id: string, title: string, type: "Lower" | "Upper" | "Full" | "CardioCore" | "GluteFocus", isRest: boolean = false): WorkoutDay => {
    currentSeed++;
    if (isRest) {
      return {
        id, title: "Rest & Recovery", description: "Take it easy today. Hydrate and stretch.",
        planType: "Recovery", goalFocus: "Rest", estimatedTime: "Active Rest", isRestDay: true,
        warmUp: [], mainLifts: [], accessories: [], coreFinishers: [], cardio: [], completed: false
      };
    }

    // Warmups
    let warmUpIds = ["wu_1"]; 
    if (type === "Upper") warmUpIds.push("wu_4", "wu_8");
    if (type === "Lower" || type === "GluteFocus" || type === "Full") warmUpIds.push("wu_2", "wu_6");
    if (type === "CardioCore") warmUpIds.push("wu_3", "wu_5");
    
    // Scale mobility by age
    if (useLowImpactCardio && warmUpIds.length < 4 && type !== "CardioCore") {
        warmUpIds.push("wu_5"); // Ankle rocks
    }

    const warmUp = warmUpIds.map((wId, i) => mapToWorkoutEx(getEx(wId), 1, i === 0 ? `${warmUpTime} mins` : "10 reps", currentSeed + i));

    let mainLifts: Exercise[] = [];
    let accessories: Exercise[] = [];
    let coreFinishers: Exercise[] = [];
    let cardio: Exercise[] = [];
    let currentSeedOffset = 0;
    
    // Helper to get unique exercises within a workout day
    const usedIdsInDay = new Set<string>();
    
    const getUniqueBestFit = (pool: string[], profile: UserProfile, seedOffset: number): ExerciseDef => {
        let attempts = 0;
        let selected: ExerciseDef;
        
        do {
            // Modify seed slightly on each attempt so we pick a different item if we hit a duplicate
            selected = findBestFit(pool, profile, currentSeed + seedOffset + attempts * 10);
            
            // Try to find a valid substitute from library if this one is already used
            if (usedIdsInDay.has(selected.id) && attempts < 5) {
               const potentialSubs = EXERCISE_LIBRARY.filter(e => 
                   e.muscleGroup === selected.muscleGroup && 
                   e.movementPattern === selected.movementPattern &&
                   e.equipmentType === selected.equipmentType &&
                   e.id !== selected.id &&
                   !usedIdsInDay.has(e.id)
               );
               
               if (potentialSubs.length > 0) {
                   const subPool = potentialSubs.map(s => s.id);
                   selected = findBestFit(subPool, profile, currentSeed + seedOffset + attempts * 10);
               }
            }
            attempts++;
        } while (usedIdsInDay.has(selected.id) && attempts < 10);
        
        usedIdsInDay.add(selected.id);
        return selected;
    };

    if (type === "Lower" || type === "GluteFocus") {
      const squat = getUniqueBestFit(["ml_sq_1", "ml_sq_2", "ml_sq_4", "ml_sq_6", "ml_sq_7"], profile, currentSeed); 
      const hinge = type === "GluteFocus" ? getUniqueBestFit(["ml_hg_2", "ml_hg_3", "ml_hg_7"], profile, currentSeed + 1) : getUniqueBestFit(["ml_hg_1", "ml_hg_4", "ml_hg_5", "ml_hg_6"], profile, currentSeed + 1);
      
      mainLifts = [mapToWorkoutEx(squat, mainLiftSets, "8-10 reps", currentSeed + 2), mapToWorkoutEx(hinge, mainLiftSets, "10-12 reps", currentSeed + 3)];
      
      let accPool = type === "GluteFocus" 
        ? ["ac_lg_5", "ac_lg_6", "ac_lg_8", "ac_lg_1", "ac_lg_9", "ac_lg_3"] 
        : ["ac_lg_1", "ac_lg_7", "ac_lg_4", "ac_lg_10", "ac_lg_2", "ac_lg_12", "ac_lg_13"];
        
      for (let i = 0; i < accessoryCount; i++) {
          accessories.push(mapToWorkoutEx(getUniqueBestFit(accPool, profile, currentSeed + 10 + i), 3, "12-15 reps", currentSeed + 20 + i));
          // Rotate pool so we don't pick the same accessory twice
          accPool = [accPool.pop() as string, ...accPool]; 
      }
      
      if (profile.focus === "Full Body" || profile.focus === "Upper Body & Core") {
          coreFinishers = [mapToWorkoutEx(getUniqueBestFit(["co_2", "co_1", "co_4"], profile, currentSeed + 30), 2, "45 sec", currentSeed + 31)];
      }
    } 
    else if (type === "Upper") {
      const push = getUniqueBestFit(["mu_ps_1", "mu_ps_2", "mu_ps_4", "mu_ps_3", "mu_ps_7"], profile, currentSeed);
      const pull = getUniqueBestFit(["mu_pl_1", "mu_pl_2", "mu_pl_3", "mu_pl_5"], profile, currentSeed + 1);
      
      mainLifts = [mapToWorkoutEx(push, mainLiftSets, "10 reps", currentSeed + 2), mapToWorkoutEx(pull, mainLiftSets, "10 reps", currentSeed + 3)];
      
      let accPool = ["au_1", "au_3", "au_5", "au_7", "au_9", "au_10", "au_2", "au_6"];
      for (let i = 0; i < accessoryCount; i++) {
          accessories.push(mapToWorkoutEx(getUniqueBestFit(accPool, profile, currentSeed + 10 + i), 3, "12 reps", currentSeed + 20 + i));
          accPool = [accPool.pop() as string, ...accPool]; 
      }
      
      coreFinishers = [mapToWorkoutEx(getUniqueBestFit(["co_1", "co_4", "co_8"], profile, currentSeed + 30), 2, "10/side", currentSeed + 31)];
    }
    else if (type === "Full") {
      const squat = getUniqueBestFit(["ml_sq_1", "ml_sq_2", "ml_sq_6"], profile, currentSeed);
      const pull = getUniqueBestFit(["mu_pl_2", "mu_pl_1"], profile, currentSeed + 1);
      mainLifts = [mapToWorkoutEx(squat, mainLiftSets, "10 reps", currentSeed + 2), mapToWorkoutEx(pull, mainLiftSets, "10 reps", currentSeed + 3)];
      
      const hinge = getUniqueBestFit(["ml_hg_1", "ml_hg_5"], profile, currentSeed + 4);
      const push = getUniqueBestFit(["mu_ps_2", "mu_ps_1", "mu_ps_7"], profile, currentSeed + 5);
      
      if (accessoryCount >= 1) accessories.push(mapToWorkoutEx(hinge, 2, "12 reps", currentSeed + 6));
      if (accessoryCount >= 2) accessories.push(mapToWorkoutEx(push, 2, "12 reps", currentSeed + 7));
      
      coreFinishers = [mapToWorkoutEx(getUniqueBestFit(["co_2", "co_6"], profile, currentSeed + 8), 2, "45 sec", currentSeed + 9)];
    }
    else if (type === "CardioCore") {
      coreFinishers = [
          mapToWorkoutEx(getUniqueBestFit(["co_4", "co_1"], profile, currentSeed), 3, "30 sec", currentSeed + 1), 
          mapToWorkoutEx(getUniqueBestFit(["co_5", "co_7"], profile, currentSeed + 2), 3, "30/side", currentSeed + 3), 
          mapToWorkoutEx(getUniqueBestFit(["co_8", "co_2"], profile, currentSeed + 4), 3, "12 reps", currentSeed + 5)
      ];
      
      if (cardioMins > 0) {
          cardio = [
              mapToWorkoutEx(getUniqueBestFit(cardioIds, profile, currentSeed + 6), 1, `${cardioMins} mins`, currentSeed + 7)
          ];
      }
    }

    if (type !== "CardioCore" && cardioMins > 0) {
      cardio = [mapToWorkoutEx(getUniqueBestFit(cardioIds, profile, currentSeed + 8), 1, `${cardioMins} mins`, currentSeed + 9)];
    }
    
    // Time enforcement loop
    let estimated = estimateTime(warmUp, mainLifts, accessories, coreFinishers, cardio);
    let iterations = 0;
    while (estimated > targetMins + 5 && iterations < 5) {
        // Workout is too long, trim
        if (accessories.length > 1) {
            accessories.pop();
            const lastAcc = accessories[accessories.length - 1];
            if (lastAcc) {
                lastAcc.sets += 1;
                lastAcc.setsData.push({ id: `set_extra_${iterations}`, reps: parseInt(lastAcc.reps.split("-")[0]) || 10, weight: null, completed: false });
            }
        }
        else if (cardio.length > 0 && cardioMins > 10) {
            cardioMins -= 5;
            cardio[0].reps = `${cardioMins} mins`;
        }
        else if (coreFinishers.length > 1) coreFinishers.pop();
        else if (mainLiftSets > 2) {
            mainLiftSets--;
            mainLifts.forEach(ex => { ex.sets = mainLiftSets; ex.setsData.pop(); });
        }
        estimated = estimateTime(warmUp, mainLifts, accessories, coreFinishers, cardio);
        iterations++;
    }

    return {
      id, title, description: `Targeted ${type.replace("Focus", "")} session.`,
      planType: type === "CardioCore" ? "Conditioning" : "Strength",
      goalFocus: profile.goal, estimatedTime: `~${estimated} mins`, isRestDay: false, completed: false,
      warmUp, mainLifts, accessories, coreFinishers, cardio
    };
  };

  const days: WorkoutDay[] = [];
  const isLowerFocus = profile.focus === "Glutes & Legs";
  
  // Weekly Structure logic based on frequency & focus
  if (profile.frequency === "2 days") {
    if (isLowerFocus) {
        days.push(createDay("d1", "Lower & Glutes A", "GluteFocus"));
        days.push(createDay("d2", "", "Full", true));
        days.push(createDay("d3", "", "Full", true));
        days.push(createDay("d4", "Full Body Focus", "Full"));
    } else {
        days.push(createDay("d1", "Full Body A", "Full"));
        days.push(createDay("d2", "", "Full", true));
        days.push(createDay("d3", "", "Full", true));
        days.push(createDay("d4", "Full Body B", "Full"));
    }
    days.push(createDay("d5", "", "Full", true));
    days.push(createDay("d6", "", "Full", true));
    days.push(createDay("d7", "", "Full", true));
  } else if (profile.frequency === "3 days") {
    if (isLowerFocus) {
        days.push(createDay("d1", "Glute Builder", "GluteFocus"));
        days.push(createDay("d2", "", "Full", true));
        days.push(createDay("d3", "Upper Body", "Upper"));
        days.push(createDay("d4", "", "Full", true));
        days.push(createDay("d5", "Lower Body", "Lower"));
    } else {
        days.push(createDay("d1", "Lower Body", "Lower"));
        days.push(createDay("d2", "", "Full", true));
        days.push(createDay("d3", "Upper Body", "Upper"));
        days.push(createDay("d4", "", "Full", true));
        days.push(createDay("d5", "Full Body", "Full"));
    }
    days.push(createDay("d6", "", "Full", true));
    days.push(createDay("d7", "", "Full", true));
  } else if (profile.frequency === "4 days") {
    if (isLowerFocus) {
        days.push(createDay("d1", "Glute Focus A", "GluteFocus"));
        days.push(createDay("d2", "Upper Body A", "Upper"));
        days.push(createDay("d3", "", "Full", true));
        days.push(createDay("d4", "Glute Focus B", "GluteFocus"));
        days.push(createDay("d5", "Upper Body B", "Upper"));
    } else {
        days.push(createDay("d1", "Lower Body A", "Lower"));
        days.push(createDay("d2", "Upper Body A", "Upper"));
        days.push(createDay("d3", "", "Full", true));
        days.push(createDay("d4", "Lower Body B", "Lower"));
        days.push(createDay("d5", "Upper Body B", "Upper"));
    }
    days.push(createDay("d6", "", "Full", true));
    days.push(createDay("d7", "", "Full", true));
  } else {
    // 5+ days
    if (profile.goal === "Lose Weight" || profile.goal === "Feel Healthier") {
        days.push(createDay("d1", "Lower Body Tone", "Lower"));
        days.push(createDay("d2", "Cardio & Core A", "CardioCore"));
        days.push(createDay("d3", "Upper Body Tone", "Upper"));
        days.push(createDay("d4", "Cardio & Core B", "CardioCore"));
        days.push(createDay("d5", "Glute Focus", "GluteFocus"));
    } else {
        days.push(createDay("d1", "Lower Body Power", "Lower"));
        days.push(createDay("d2", "Upper Body Power", "Upper"));
        days.push(createDay("d3", "Cardio & Core", "CardioCore"));
        days.push(createDay("d4", "Lower Body Hypertrophy", "Lower"));
        days.push(createDay("d5", "Upper Body Hypertrophy", "Upper"));
    }
    days.push(createDay("d6", "", "Full", true));
    days.push(createDay("d7", "", "Full", true));
  }
  
  const planName = profile.goal === "Lose Weight" ? "Lean & Toned Program" :
                   isLowerFocus ? "Glute Builder Routine" : 
                   profile.goal === "Build Muscle" ? "Strength & Sculpt" :
                   "Healthy Base Program";

  return {
    id: `plan_${Date.now()}`,
    name: planName,
    description: "Your personalized weekly Mewve schedule.",
    matchReason: `Built for ${profile.level.toLowerCase()} targeting ${profile.goal.toLowerCase()} with a focus on ${profile.focus.toLowerCase()}.`,
    personalisationTrace: trace,
    days,
    currentDayIndex: 0,
    currentMesocycleIndex: 1,
    weekInMesocycle: 1,
    currentWeekStartDate: new Date().toISOString()
  };
}
import { useState, useEffect } from "react";
import { generateDeterministicPlan } from "./generators/programGenerator";

export type FitnessLevel = "Complete Beginner" | "Some Experience" | "Comfortable";
export type MainGoal = "Build Muscle" | "Get Toned" | "Feel Healthier" | "Lose Weight";
export type MuscleFocus = "Full Body" | "Glutes & Legs" | "Upper Body & Core";
export type GymFrequency = "2 days" | "3 days" | "4 days" | "5+ days";
export type WorkoutStyle = "Simple & Quick" | "Standard Trainer" | "Machine Only" | "Dumbbells Only";
export type CardioPreference = "None" | "Light" | "Heavy";
export type DurationPreference = "30 mins" | "45 mins" | "60 mins+";

export interface UserProfile {
  name: string;
  ageGroup: string;
  age?: number;
  level: FitnessLevel;
  goal: MainGoal;
  secondaryGoals: string[];
  bodyType: string;
  height: { ft: number, in: number, cm: number, unit: "ft" | "cm" };
  weight: { value: number, unit: "lb" | "kg" };
  weightUnit: "lb" | "kg";
  focus: MuscleFocus;
  frequency: GymFrequency;
  style: WorkoutStyle;
  cardio: CardioPreference;
  duration: DurationPreference;
  isOnboarded: boolean;
  isPremium: boolean;
  profilePicture?: string;
  workoutReminders?: boolean;
  restDayNotifications?: boolean;
}

export interface WorkoutSet {
  id: string;
  reps: number;
  weight: number | null;
  completed: boolean;
}

export type ExerciseCategory = "Warm-Up" | "Main Lift" | "Accessory" | "Core" | "Cardio";

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  category: ExerciseCategory;
  equipmentType: string;
  sets: number;
  reps: string;
  restSuggestion: string;
  beginnerTip: string;
  coachingCue: string;
  commonMistake: string;
  substitute: string;
  catDemoLoop: string;
  videoLink?: string;
  setsData: WorkoutSet[];
  notes?: string;
}

export interface WorkoutDay {
  id: string;
  title: string;
  description: string;
  planType: string;
  goalFocus: string;
  estimatedTime: string;
  isRestDay: boolean;
  warmUp: Exercise[];
  mainLifts: Exercise[];
  accessories: Exercise[];
  coreFinishers: Exercise[];
  cardio: Exercise[];
  completed: boolean;
  dateCompleted?: string;
}

export interface PersonalisationTrace {
  inputsUsed: string[];
  adjustments: string[];
  computedTargets: {
    volumeTarget: string;
    cardioMinutes: number;
    effortTarget: string;
  };
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  matchReason: string;
  personalisationTrace?: PersonalisationTrace;
  days: WorkoutDay[];
  currentDayIndex: number;
  currentMesocycleIndex?: number;
  weekInMesocycle?: number;
  currentWeekStartDate?: string;
}

export interface WaterEntry {
  id: string;
  amountMl: number;
  timestamp: string;
}

export interface HydrationData {
  entries: WaterEntry[];
  dailyGoalMl: number;
  streak: number;
  lastDate: string;
  weeklyTotals: { date: string; totalMl: number }[];
}

export interface AppState {
  profile: UserProfile;
  currentPlan: WorkoutPlan | null;
  streak: number;
  workoutsCompleted: number;
  waterGlasses: number;
  hydration: HydrationData;
}

const todayStr = () => new Date().toISOString().split("T")[0];

const DEFAULT_HYDRATION: HydrationData = {
  entries: [],
  dailyGoalMl: 2000,
  streak: 0,
  lastDate: todayStr(),
  weeklyTotals: [],
};

const DEFAULT_STATE: AppState = {
  profile: {
    name: "",
    ageGroup: "",
    level: "Complete Beginner",
    goal: "Build Muscle",
    secondaryGoals: [],
    bodyType: "",
    height: { ft: 5, in: 4, cm: 162, unit: "ft" },
    weight: { value: 140, unit: "lb" },
    weightUnit: "lb",
    focus: "Full Body",
    frequency: "3 days",
    style: "Standard Trainer",
    cardio: "Light",
    duration: "45 mins",
    isOnboarded: false,
    isPremium: false,
    workoutReminders: true,
    restDayNotifications: true,
  },
  currentPlan: null,
  streak: 0,
  workoutsCompleted: 0,
  waterGlasses: 0,
  hydration: DEFAULT_HYDRATION,
};

function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function migrateAndResetState(raw: AppState): AppState {
  const today = todayStr();

  if (!raw.hydration) {
    raw = { ...raw, hydration: { ...DEFAULT_HYDRATION, lastDate: today } };
  }

  const h = raw.hydration;

  if (h.lastDate !== today) {
    const dayTotal = h.entries.reduce((sum, e) => sum + e.amountMl, 0);
    const hitGoal = dayTotal >= h.dailyGoalMl;
    const newWeekly = [{ date: h.lastDate, totalMl: dayTotal }, ...h.weeklyTotals].slice(0, 7);
    return {
      ...raw,
      hydration: {
        ...h,
        entries: [],
        lastDate: today,
        weeklyTotals: newWeekly,
        streak: hitGoal ? h.streak + 1 : 0,
      },
    };
  }

  return raw;
}

let memoryState: AppState = (() => {
  try {
    const stored = localStorage.getItem("mewve_state_v1");
    if (stored) {
      return migrateAndResetState(JSON.parse(stored));
    }
  } catch (e) {}
  return DEFAULT_STATE;
})();

type Listener = () => void;
let listeners: Listener[] = [];

const emit = () => {
  localStorage.setItem("mewve_state_v1", JSON.stringify(memoryState));
  listeners.forEach(l => l());
};

export function useAppStore() {
  const [state, setState] = useState<AppState>(memoryState);

  useEffect(() => {
    const listener = () => setState({ ...memoryState });
    listeners.push(listener);
    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  }, []);

  const updateProfile = (updates: Partial<UserProfile>) => {
    memoryState = { ...memoryState, profile: { ...memoryState.profile, ...updates } };
    emit();
  };

  const regeneratePlan = () => {
    const plan = generateDeterministicPlan(memoryState.profile);
    memoryState = { ...memoryState, currentPlan: plan };
    emit();
  };

  const completeOnboarding = () => {
    const plan = generateDeterministicPlan(memoryState.profile);
    memoryState = {
      ...memoryState,
      profile: { ...memoryState.profile, isOnboarded: true },
      currentPlan: plan,
    };
    emit();
  };

  const upgradeToPremium = () => {
    memoryState = { ...memoryState, profile: { ...memoryState.profile, isPremium: true } };
    emit();
  };

  const updateSet = (dayId: string, exerciseId: string, setId: string, updates: Partial<WorkoutSet>, category: keyof WorkoutDay) => {
    if (!memoryState.currentPlan) return;
    const newPlan = { ...memoryState.currentPlan };
    const dayIndex = newPlan.days.findIndex(d => d.id === dayId);
    if (dayIndex === -1) return;
    const section = newPlan.days[dayIndex][category] as Exercise[];
    if (!section) return;
    const exIndex = section.findIndex(e => e.id === exerciseId);
    if (exIndex === -1) return;
    const setIndex = section[exIndex].setsData.findIndex(set => set.id === setId);
    if (setIndex === -1) return;
    section[exIndex].setsData[setIndex] = { ...section[exIndex].setsData[setIndex], ...updates };
    memoryState = { ...memoryState, currentPlan: newPlan };
    emit();
  };

  const updateExerciseNote = (dayId: string, exerciseId: string, category: keyof WorkoutDay, note: string) => {
    if (!memoryState.currentPlan) return;
    const newPlan = { ...memoryState.currentPlan };
    const dayIndex = newPlan.days.findIndex(d => d.id === dayId);
    if (dayIndex === -1) return;
    const section = newPlan.days[dayIndex][category] as Exercise[];
    if (!section) return;
    const exIndex = section.findIndex(e => e.id === exerciseId);
    if (exIndex === -1) return;
    section[exIndex].notes = note;
    memoryState = { ...memoryState, currentPlan: newPlan };
    emit();
  };

  const completeDay = (dayId: string) => {
    if (!memoryState.currentPlan) return;
    const newPlan = { ...memoryState.currentPlan };
    const dayIndex = newPlan.days.findIndex(d => d.id === dayId);
    if (dayIndex !== -1) {
      newPlan.days[dayIndex].completed = true;
      newPlan.days[dayIndex].dateCompleted = new Date().toISOString();
    }
    memoryState = {
      ...memoryState,
      currentPlan: newPlan,
      workoutsCompleted: memoryState.workoutsCompleted + 1,
      streak: memoryState.streak + 1,
    };
    emit();
  };

  const logWaterMl = (amountMl: number) => {
    const entry: WaterEntry = {
      id: generateId(),
      amountMl,
      timestamp: new Date().toISOString(),
    };
    const newEntries = [entry, ...memoryState.hydration.entries];
    memoryState = {
      ...memoryState,
      waterGlasses: memoryState.waterGlasses + 1,
      hydration: { ...memoryState.hydration, entries: newEntries },
    };
    emit();
  };

  const removeWaterEntry = (entryId: string) => {
    const newEntries = memoryState.hydration.entries.filter(e => e.id !== entryId);
    memoryState = {
      ...memoryState,
      hydration: { ...memoryState.hydration, entries: newEntries },
    };
    emit();
  };

  const undoLastWaterEntry = () => {
    if (memoryState.hydration.entries.length === 0) return;
    const newEntries = memoryState.hydration.entries.slice(1);
    memoryState = {
      ...memoryState,
      hydration: { ...memoryState.hydration, entries: newEntries },
    };
    emit();
  };

  const setWaterGoal = (goalMl: number) => {
    memoryState = {
      ...memoryState,
      hydration: { ...memoryState.hydration, dailyGoalMl: goalMl },
    };
    emit();
  };

  const logWater = () => {
    logWaterMl(250);
  };

  const resetWater = () => {
    memoryState = { ...memoryState, waterGlasses: 0, hydration: { ...memoryState.hydration, entries: [] } };
    emit();
  };

  const resetData = () => {
    memoryState = DEFAULT_STATE;
    emit();
  };

  return {
    state,
    updateProfile,
    regeneratePlan,
    completeOnboarding,
    upgradeToPremium,
    updateSet,
    updateExerciseNote,
    completeDay,
    logWater,
    logWaterMl,
    removeWaterEntry,
    undoLastWaterEntry,
    setWaterGoal,
    resetWater,
    resetData,
  };
}

import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAppStore, MainGoal, FitnessLevel, MuscleFocus, GymFrequency, DurationPreference } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronRight, ArrowLeft, Sparkles, Check } from "lucide-react";
import { cn } from "@/lib/utils";

import catGreeting from "@/assets/cat-greeting.png";
import catLoseWeight from "@/assets/cat-lose-weight.png";
import catToned from "@/assets/cat-toned.png";
import catHealthy from "@/assets/cat-healthy.png";
import catMuscle from "@/assets/cat-muscle.png";

// New assets
import ageUnder18 from "@/assets/age-1-stock.png";
import age18to24 from "@/assets/age-2-stock.png";
import age25to34 from "@/assets/age-3-stock.png";
import age35to44 from "@/assets/age-4-stock.png";
import age45to54 from "@/assets/age-5-stock.png";
import age55plus from "@/assets/age-6-stock.png";

import bodySlenderImg from "@/assets/body-slender-stock.png";
import bodyAthleticImg from "@/assets/body-athletic-stock.png";
import bodyCurvyImg from "@/assets/body-curvy-stock.png";
import bodySoftImg from "@/assets/body-full-figured-stock.png";

import catSad from "@/assets/mascots/cat_face_sad.svg";
import catHappy from "@/assets/mascots/cat_face_happy.svg";
import catProgress1 from "@/assets/mascots/cat_progress_1.svg";
import catProgress2 from "@/assets/mascots/cat_progress_2.svg";
import catProgress3 from "@/assets/mascots/cat_progress_3.svg";

import catThumbsUp from "@/assets/mascots/cat_thumbs_up.svg";
import { generateDeterministicPlan } from "@/lib/generators/programGenerator";

import { Activity, Apple, Brain, ActivitySquare, PersonStanding, Lock, Camera, Shield } from "lucide-react";

const GOALS: { label: MainGoal; image: string }[] = [
  { label: "Lose Weight", image: catLoseWeight },
  { label: "Get Toned", image: catToned },
  { label: "Build Muscle", image: catMuscle },
  { label: "Feel Healthier", image: catHealthy }
];

const AGE_GROUPS = [
  { label: "<18", image: ageUnder18 },
  { label: "18~24", image: age18to24 },
  { label: "25~34", image: age25to34 },
  { label: "35~44", image: age35to44 },
  { label: "45~54", image: age45to54 },
  { label: "≥55", image: age55plus },
];

const OTHER_GOALS = [
  { id: "Look better", icon: Activity },
  { id: "Healthy lifestyle", icon: Apple },
  { id: "Menopause improvement", icon: Brain },
  { id: "Strengthen joints & prevent injury", icon: ActivitySquare },
  { id: "Improve posture & flexibility", icon: PersonStanding }
];

const BODY_TYPES = [
  { id: "Slender", image: bodySlenderImg },
  { id: "Athletic", image: bodyAthleticImg },
  { id: "Curvy", image: bodyCurvyImg },
  { id: "Soft", image: bodySoftImg }
];

const LEVELS: FitnessLevel[] = ["Complete Beginner", "Some Experience", "Comfortable"];
const FOCUSES: MuscleFocus[] = ["Full Body", "Glutes & Legs", "Upper Body & Core"];
const FREQUENCIES: GymFrequency[] = ["2 days", "3 days", "4 days", "5+ days"];
const DURATIONS: DurationPreference[] = ["30 mins", "45 mins", "60 mins+"];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const { state, updateProfile, completeOnboarding } = useAppStore();
  const [, setLocation] = useLocation();

  // 1: Name, 2: Age, 3: Main Goal, 4: Body Type, 5: Height/Weight, 6: Level, 7: Focus, 8: Freq, 9: Duration, 10: Graph, 11: Final
  const totalSteps = 11;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(s => s + 1);
    } else {
      completeOnboarding();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(s => s - 1);
    }
  };

  const toggleSecondaryGoal = (goal: string) => {
    const current = state.profile.secondaryGoals || [];
    if (current.includes(goal)) {
      updateProfile({ secondaryGoals: current.filter(g => g !== goal) });
    } else {
      updateProfile({ secondaryGoals: [...current, goal] });
    }
  };

  // BMI Calculation (Always computed in Metric)
  let bmiValue = 0;
  if (state.profile.height && state.profile.weight && (state.profile.height.ft > 0 || state.profile.height.cm > 0) && state.profile.weight.value > 0) {
    let weightInKg = state.profile.weight.value;
    if (state.profile.weight.unit === "lb") {
      weightInKg = weightInKg * 0.45359237;
    }

    let heightInMeters = 0;
    if (state.profile.height.unit === "ft") {
      const heightInInches = (state.profile.height.ft || 0) * 12 + (state.profile.height.in || 0);
      heightInMeters = heightInInches * 0.0254;
    } else {
      heightInMeters = (state.profile.height.cm || 0) / 100;
    }

    if (heightInMeters > 0) {
      bmiValue = weightInKg / (heightInMeters * heightInMeters);
    }
  }
  const bmi = isNaN(bmiValue) || bmiValue === Infinity || bmiValue === 0 ? "0.0" : bmiValue.toFixed(1);

  let bmiLabel = "Normal";
  let bmiColor = "text-green-500 bg-green-50";
  let bmiCat = catHappy;
  if (bmiValue > 0 && bmiValue < 18.5) { 
    bmiLabel = "Underweight"; 
    bmiColor = "text-blue-500 bg-blue-50"; 
    bmiCat = catSad;
  } else if (bmiValue > 25 && bmiValue < 30) { 
    bmiLabel = "Slightly High"; 
    bmiColor = "text-orange-500 bg-orange-50"; 
    bmiCat = catSad;
  } else if (bmiValue >= 30) { 
    bmiLabel = "High"; 
    bmiColor = "text-red-500 bg-red-50"; 
    bmiCat = catSad;
  }

  const canProceed = () => {
    if (step === 1 && !state.profile.name.trim()) return false;
    if (step === 2 && !state.profile.ageGroup) return false;
    if (step === 4 && !state.profile.bodyType) return false;
    return true;
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background px-6 pt-12 pb-8 animate-in fade-in duration-500 overflow-y-auto">
      {/* Header & Progress */}
      <div className="flex items-center justify-between mb-8 shrink-0">
        {step > 1 ? (
          <button onClick={handleBack} className="p-2 -ml-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={24} />
          </button>
        ) : <div className="w-10" />}
        
        <div className="flex gap-1 flex-1 max-w-[200px] justify-center mx-4">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i + 1 === step ? "flex-1 bg-primary" : i + 1 < step ? "w-1.5 bg-primary/40" : "w-1.5 bg-secondary"
              )}
            />
          ))}
        </div>
        
        <div className="w-10" />
      </div>

      <div className="flex-1 flex flex-col items-center text-center max-w-sm mx-auto w-full pb-10">
        
        {step === 1 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex flex-col items-center justify-center flex-1">
            <div className="w-48 h-48 mb-8 relative flex justify-center items-center">
               <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
               <img src={catGreeting} alt="Cute cat waving" className="w-full h-full object-contain relative z-10 animate-gentle-wave origin-bottom" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-3 text-foreground">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-500 font-serif italic">Mewve</span>
            </h1>
            <p className="text-muted-foreground mb-8">The soft, aesthetic gym guide for girls. Let's build a personalized program just for you.</p>
            <div className="w-full">
              <label className="block text-sm font-medium text-foreground mb-2 text-left ml-1">What's your name?</label>
              <Input 
                value={state.profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                placeholder="Enter your name" 
                className="w-full h-14 rounded-2xl bg-white border-none shadow-sm text-lg px-6"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full">
            <h1 className="text-2xl font-display font-bold mb-2">What is your age group?</h1>
            <p className="text-muted-foreground mb-8 text-sm">We use this to tailor your recovery and intensity.</p>
            <div className="grid grid-cols-2 gap-4 w-full">
              {AGE_GROUPS.map((age) => (
                <button
                  key={age.label}
                  onClick={() => updateProfile({ ageGroup: age.label })}
                  className={cn(
                    "flex flex-col items-center overflow-hidden rounded-2xl border-2 transition-all relative group",
                    state.profile.ageGroup === age.label 
                      ? "border-primary shadow-md scale-[1.02]" 
                      : "border-transparent bg-white shadow-sm hover:scale-[1.01]"
                  )}
                >
                  <div className="w-full aspect-[1/1] bg-secondary/30 relative overflow-hidden">
                    <img 
                      src={age.image} 
                      alt={age.label} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {state.profile.ageGroup === age.label && (
                      <div className="absolute inset-0 bg-primary/10" />
                    )}
                  </div>
                  <div className={cn(
                    "w-full py-3 text-sm font-bold z-10",
                    state.profile.ageGroup === age.label ? "bg-primary text-primary-foreground" : "bg-white text-foreground"
                  )}>
                    {age.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full">
            <h1 className="text-2xl font-display font-bold mb-2">What is your main goal?</h1>
            <p className="text-muted-foreground mb-8 text-sm">We'll use this to program your workouts.</p>
            <div className="space-y-4 w-full">
              {GOALS.map(goal => (
                <button
                  key={goal.label}
                  onClick={() => updateProfile({ goal: goal.label })}
                  className={cn(
                    "w-full px-5 py-4 rounded-2xl border-2 transition-all text-left font-medium flex items-center justify-between group h-32 overflow-hidden",
                    state.profile.goal === goal.label 
                      ? "border-primary bg-primary/10 text-primary-foreground shadow-sm scale-[1.02]" 
                      : "border-transparent bg-white shadow-sm text-foreground hover:bg-secondary/50"
                  )}
                >
                  <span className="text-xl font-bold">{goal.label}</span>
                  <div className="w-28 h-28 relative flex items-center justify-center -mr-4">
                    <div className={cn("absolute inset-0 rounded-full blur-md transition-opacity duration-300", state.profile.goal === goal.label ? "bg-primary/20 opacity-100" : "opacity-0")} />
                    <img src={goal.image} alt={goal.label} className={cn("w-full h-full object-contain relative z-10 transition-transform duration-300", state.profile.goal === goal.label ? "scale-[1.4] animate-soft-bounce" : "scale-[1.3] group-hover:scale-[1.4]")} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full">
            <h1 className="text-2xl font-display font-bold mb-2">Choose your body type</h1>
            <p className="text-muted-foreground mb-8 text-sm">This helps us estimate your starting point.</p>
            <div className="grid grid-cols-2 gap-4 w-full">
              {BODY_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => updateProfile({ bodyType: type.id })}
                  className={cn(
                    "flex flex-col items-center overflow-hidden rounded-2xl border-2 transition-all relative group bg-white",
                    state.profile.bodyType === type.id 
                      ? "border-primary shadow-md scale-[1.02]" 
                      : "border-transparent shadow-sm hover:scale-[1.01]"
                  )}
                >
                  <div className="w-full p-2 py-3 text-sm font-bold text-foreground z-10 bg-white">
                    {type.id}
                  </div>
                  <div className="w-full aspect-[3/4] relative overflow-hidden bg-secondary/20">
                    <img 
                      src={type.image} 
                      alt={type.id} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {state.profile.bodyType === type.id && (
                      <div className="absolute inset-0 bg-primary/10" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex flex-col items-center h-full">
            <h1 className="text-2xl font-display font-bold mb-2">What's your height & weight?</h1>
            <div className="bg-primary/10 text-primary-foreground/80 px-4 py-3 rounded-2xl text-sm flex items-center gap-3 w-full mb-8 text-left">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                <img src={catHealthy} alt="Cat" className="w-5 h-5 object-contain" />
              </div>
              <span className="text-foreground">I will use this data to calculate your BMI and personalize the plan.</span>
            </div>
            
            <div className="w-full space-y-10 flex-1">
              {/* Height */}
              <div className="flex flex-col items-center">
                <div className="flex items-center justify-between w-full mb-4">
                   <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest pl-2">Height & Weight</div>
                   <div className="bg-secondary rounded-lg p-1 flex gap-1 text-xs font-bold">
                     <button 
                       className={cn("px-3 py-1 rounded shadow-sm", state.profile.height?.unit === "ft" ? "bg-white" : "text-muted-foreground bg-transparent shadow-none")}
                       onClick={() => {
                         // Switch to Imperial
                         if (state.profile.height?.unit !== "ft") {
                           let currentKg = state.profile.weight?.value || 0;
                           let newLbs = currentKg / 0.45359237;
                           
                           let currentCm = state.profile.height?.cm || 0;
                           let totalInches = currentCm / 2.54;
                           let newFt = Math.floor(totalInches / 12);
                           let newIn = Math.round(totalInches % 12);
                           if (newIn === 12) { newFt += 1; newIn = 0; }

                           updateProfile({ 
                             height: { ...state.profile.height, unit: "ft", ft: newFt, in: newIn },
                             weight: { ...state.profile.weight, unit: "lb", value: currentKg > 0 ? parseFloat(newLbs.toFixed(1)) : 0 }
                           });
                         }
                       }}
                     >Imperial</button>
                     <button 
                       className={cn("px-3 py-1 rounded shadow-sm", state.profile.height?.unit === "cm" ? "bg-white" : "text-muted-foreground bg-transparent shadow-none")}
                       onClick={() => {
                         // Switch to Metric
                         if (state.profile.height?.unit !== "cm") {
                           let currentLbs = state.profile.weight?.value || 0;
                           let newKg = currentLbs * 0.45359237;
                           
                           let currentFt = state.profile.height?.ft || 0;
                           let currentIn = state.profile.height?.in || 0;
                           let totalInches = (currentFt * 12) + currentIn;
                           let newCm = Math.round(totalInches * 2.54);

                           updateProfile({ 
                             height: { ...state.profile.height, unit: "cm", cm: newCm },
                             weight: { ...state.profile.weight, unit: "kg", value: currentLbs > 0 ? parseFloat(newKg.toFixed(1)) : 0 }
                           });
                         }
                       }}
                     >Metric</button>
                   </div>
                </div>
                
                {state.profile.height?.unit === "cm" ? (
                  <div className="flex items-baseline justify-center gap-2 text-5xl font-display font-bold text-foreground border-b-2 border-primary/30 focus-within:border-primary pb-1 mt-4">
                    <input 
                      type="number" 
                      value={state.profile.height?.cm || ""}
                      onChange={(e) => updateProfile({ height: { ...state.profile.height, cm: parseInt(e.target.value) || 0 } })}
                      className="w-24 text-center bg-transparent outline-none appearance-none"
                    />
                    <span className="text-base text-muted-foreground font-sans">cm</span>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-center gap-4 text-4xl font-display font-bold text-foreground mt-4">
                    <div className="flex items-baseline border-b-2 border-primary/30 focus-within:border-primary pb-1">
                      <input 
                        type="number" 
                        value={state.profile.height?.ft || ""}
                        onChange={(e) => updateProfile({ height: { ...state.profile.height, ft: parseInt(e.target.value) || 0 } })}
                        className="w-12 text-center bg-transparent outline-none appearance-none"
                      />
                      <span className="text-base text-muted-foreground font-sans ml-1">ft</span>
                    </div>
                    <div className="flex items-baseline border-b-2 border-primary/30 focus-within:border-primary pb-1">
                      <input 
                        type="number" 
                        value={state.profile.height?.in || ""}
                        onChange={(e) => updateProfile({ height: { ...state.profile.height, in: parseInt(e.target.value) || 0 } })}
                        className="w-12 text-center bg-transparent outline-none appearance-none"
                      />
                      <span className="text-base text-muted-foreground font-sans ml-1">in</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Weight */}
              <div className="flex flex-col items-center">
                <div className="flex items-baseline justify-center gap-2 text-5xl font-display font-bold text-foreground border-b-2 border-primary/30 focus-within:border-primary pb-1 mt-4">
                  <input 
                    type="number" 
                    value={state.profile.weight?.value || ""}
                    onChange={(e) => updateProfile({ weight: { ...state.profile.weight, value: parseFloat(e.target.value) || 0 } })}
                    className="w-24 text-center bg-transparent outline-none appearance-none"
                  />
                  <span className="text-base text-muted-foreground font-sans">{state.profile.weight?.unit || "lb"}</span>
                </div>
              </div>

              {/* BMI Card */}
              {state.profile.height && state.profile.weight && (state.profile.height.ft > 0 || state.profile.height.cm > 0) && state.profile.weight.value > 0 && (
                <div className="bg-orange-50/50 border border-orange-100 p-5 rounded-3xl w-full text-left mt-8 animate-in fade-in zoom-in duration-500 flex gap-4">
                  <div className="w-16 h-16 shrink-0 mt-1">
                     <img src={bmiCat} alt={bmiLabel} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-medium text-foreground">Your BMI:</span>
                      <span className="text-2xl font-bold text-orange-600">{bmi}</span>
                    </div>
                    <div className="mb-2"><span className={cn("text-[10px] px-2 py-0.5 rounded font-bold uppercase", bmiColor)}>{bmiLabel}</span></div>
                    <p className="text-[13px] text-muted-foreground leading-relaxed">
                      The best range is 18.5-24.9. Don't worry about the numbers too much, we will focus on building a healthy routine together!
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex-1 flex flex-col justify-center">
            <h1 className="text-2xl font-display font-bold mb-2">What's your experience level?</h1>
            <p className="text-muted-foreground mb-8 text-sm">We'll adjust the complexity.</p>
            <div className="space-y-3 w-full">
              {LEVELS.map(level => (
                <button
                  key={level}
                  onClick={() => updateProfile({ level })}
                  className={cn(
                    "w-full p-5 rounded-2xl border-2 transition-all text-left font-medium",
                    state.profile.level === level 
                      ? "border-primary bg-primary/10 text-primary-foreground shadow-sm scale-[1.02]" 
                      : "border-transparent bg-white shadow-sm text-foreground hover:bg-secondary/50"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex-1 flex flex-col justify-center">
            <h1 className="text-2xl font-display font-bold mb-2">Favorite muscle focus?</h1>
            <p className="text-muted-foreground mb-8 text-sm">Where do you want to spend extra time?</p>
            <div className="space-y-3 w-full">
              {FOCUSES.map(focus => (
                <button
                  key={focus}
                  onClick={() => updateProfile({ focus })}
                  className={cn(
                    "w-full p-5 rounded-2xl border-2 transition-all text-left font-medium",
                    state.profile.focus === focus 
                      ? "border-primary bg-primary/10 text-primary-foreground shadow-sm scale-[1.02]" 
                      : "border-transparent bg-white shadow-sm text-foreground hover:bg-secondary/50"
                  )}
                >
                  {focus}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex-1 flex flex-col justify-center">
            <h1 className="text-2xl font-display font-bold mb-2">How many days a week?</h1>
            <p className="text-muted-foreground mb-8 text-sm">Consistency is the secret.</p>
            <div className="space-y-3 w-full">
              {FREQUENCIES.map(freq => (
                <button
                  key={freq}
                  onClick={() => updateProfile({ frequency: freq })}
                  className={cn(
                    "w-full p-5 rounded-2xl border-2 transition-all text-left font-medium",
                    state.profile.frequency === freq 
                      ? "border-primary bg-primary/10 text-primary-foreground shadow-sm scale-[1.02]" 
                      : "border-transparent bg-white shadow-sm text-foreground hover:bg-secondary/50"
                  )}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex-1 flex flex-col justify-center">
            <h1 className="text-2xl font-display font-bold mb-2">Preferred workout length?</h1>
            <p className="text-muted-foreground mb-8 text-sm">Including warm-up and cool-down.</p>
            <div className="space-y-3 w-full">
              {DURATIONS.map(dur => (
                <button
                  key={dur}
                  onClick={() => updateProfile({ duration: dur })}
                  className={cn(
                    "w-full p-5 rounded-2xl border-2 transition-all text-left font-medium",
                    state.profile.duration === dur 
                      ? "border-primary bg-primary/10 text-primary-foreground shadow-sm scale-[1.02]" 
                      : "border-transparent bg-white shadow-sm text-foreground hover:bg-secondary/50"
                  )}
                >
                  {dur}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 10 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex-1 flex flex-col items-center">
            <h1 className="text-3xl font-display font-bold mb-2 text-foreground">You have great potential to crush your goals!</h1>
            
            {/* Visual Graph Area */}
            <div className="w-full relative mt-12 mb-8 h-48 bg-white rounded-3xl p-6 shadow-sm border border-border/50">
               {/* SVG Graph */}
               <svg className="w-full h-full overflow-visible" viewBox="0 0 200 100" preserveAspectRatio="none">
                 <defs>
                   <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                     <stop offset="0%" stopColor="#8b5cf6" />
                     <stop offset="50%" stopColor="#d946ef" />
                     <stop offset="100%" stopColor="#ec4899" />
                   </linearGradient>
                   <linearGradient id="fillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                     <stop offset="0%" stopColor="#ec4899" stopOpacity="0.2" />
                     <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
                   </linearGradient>
                 </defs>
                 
                 {/* Fill */}
                 <path d="M 0,80 C 50,80 70,75 100,50 C 130,25 160,0 200,0 L 200,100 L 0,100 Z" fill="url(#fillGrad)" />
                 
                 {/* Line */}
                 <path d="M 0,80 C 50,80 70,75 100,50 C 130,25 160,0 200,0" fill="none" stroke="url(#lineGrad)" strokeWidth="4" strokeLinecap="round" className="animate-[dash_2s_ease-out_forwards]" />
                 
                 {/* Points & Labels */}
                 <circle cx="20" cy="78" r="4" fill="#8b5cf6" className="animate-in zoom-in delay-300 fill-mode-both" />
                 <text x="20" y="115" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">3 Days</text>
                 
                 <circle cx="100" cy="50" r="4" fill="#d946ef" className="animate-in zoom-in delay-500 fill-mode-both" />
                 <text x="100" y="115" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">7 Days</text>
                 
                 <circle cx="200" cy="0" r="6" fill="#ec4899" className="animate-in zoom-in delay-700 fill-mode-both shadow-lg" />
                 <text x="200" y="115" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="bold">30 Days</text>
                 <text x="200" y="-30" fontSize="12" fill="#ec4899" fontWeight="bold" textAnchor="middle">Goal!</text>
               </svg>
               
               {/* Mascot Overlays */}
               {/* Small nervous cat at 3 days */}
               <div className="absolute top-[50%] left-[5%] w-8 h-8 animate-in zoom-in delay-300 fill-mode-both">
                  <img src={catProgress1} alt="Starting out cat" className="w-full h-full object-contain drop-shadow-sm" />
               </div>
               
               {/* Medium confident cat at 7 days */}
               <div className="absolute top-[20%] left-[45%] w-10 h-10 animate-in zoom-in delay-500 fill-mode-both">
                  <img src={catProgress2} alt="Progressing cat" className="w-full h-full object-contain drop-shadow-sm" />
               </div>
               
               {/* Large ecstatic cat at 30 days (Goal) */}
               <div className="absolute top-[5px] right-[10px] w-14 h-14 animate-in slide-in-from-bottom-8 zoom-in delay-1000 fill-mode-both animate-soft-bounce">
                  <img src={catProgress3} alt="Goal reached cat" className="w-full h-full object-contain drop-shadow-md" />
               </div>
            </div>

            <p className="text-muted-foreground text-sm leading-relaxed px-4 text-center mt-4">
              You're on an amazing journey! Stay focused, and <strong className="text-foreground">you'll reach your goal!</strong> Your dedication will pay off—every step forward brings you closer to your best self! Let's do it!
            </p>
          </div>
        )}

        {step === 11 && (
          <div className="animate-in slide-in-from-right-4 duration-500 w-full flex flex-col items-center justify-center flex-1">
            <div className="w-32 h-32 mb-8 bg-primary/10 rounded-full flex items-center justify-center shadow-inner-soft relative mt-4">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
              <img src={catGreeting} alt="Cute cat mascot" className="w-[85%] h-[85%] object-contain relative z-10" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">You're ready, {state.profile.name || "friend"}!</h1>
            <p className="text-muted-foreground mb-4 text-sm">We've built a structured, trainer-style plan tailored to your {state.profile.bodyType.toLowerCase()} body type and goals.</p>
            
            {/* Real Plan Preview */}
            {(() => {
              const previewPlan = generateDeterministicPlan(state.profile);
              // Show up to the number of days they selected, max 7
              const freqNum = parseInt(state.profile.frequency.charAt(0)) || 3;
              const previewDays = previewPlan.days.slice(0, freqNum);
              
              return (
                <div className="bg-white p-5 rounded-3xl w-full shadow-sm mb-4 text-left border border-border/50 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-xl transform translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform"></div>
                  <div className="relative z-10">
                    <div className="text-[10px] text-primary font-bold tracking-widest uppercase mb-1">Your Weekly Schedule</div>
                    <div className="text-xl font-display font-bold text-foreground mb-1 leading-tight">
                      {previewPlan.name}
                    </div>
                    <div className="text-muted-foreground text-sm flex gap-2 items-center flex-wrap mt-2 mb-4">
                      <span className="bg-secondary px-2 py-1 rounded-md text-foreground/80 font-medium text-[10px] uppercase tracking-wide">{state.profile.frequency}</span>
                      <span className="bg-secondary px-2 py-1 rounded-md text-foreground/80 font-medium text-[10px] uppercase tracking-wide">{state.profile.duration}</span>
                      <span className="bg-secondary px-2 py-1 rounded-md text-foreground/80 font-medium text-[10px] uppercase tracking-wide">{state.profile.level}</span>
                    </div>
                    
                    <div className="space-y-2">
                      {previewDays.map((day, idx) => (
                        <div key={idx} className="bg-secondary/30 rounded-xl p-3 border border-border/30">
                          <div className="text-sm font-bold flex justify-between items-center mb-1">
                            <span>Day {idx + 1}: {day.isRestDay ? "Rest" : day.title}</span>
                            <span className={cn("text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full", day.isRestDay ? "bg-blue-500/10 text-blue-500" : "bg-primary/10 text-primary")}>
                              {day.planType}
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {day.isRestDay ? day.description : `${day.warmUp.length} Warmup, ${day.mainLifts.map(m=>m.name).join(", ")}${day.accessories.length ? ` + Accessories` : ""}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
            
            {/* Pink/Cream Premium Paywall */}
            <div className="bg-primary/5 p-6 rounded-3xl w-full shadow-sm mb-6 text-left border border-primary/20 relative">
              <div className="absolute top-0 right-0 p-3 opacity-20 pointer-events-none">
                <Sparkles size={64} className="text-primary" />
              </div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-2.5 py-1 rounded-full mb-3 uppercase tracking-wider">
                  <Lock size={12} /> Mewve Premium
                </div>
                <h3 className="text-xl font-display font-bold mb-2 text-foreground">Unlock Your Full Program</h3>
                <ul className="space-y-2 mb-5 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><Check size={16} className="text-primary shrink-0 mt-0.5" /> Tailored AI-refined weekly plans</li>
                  <li className="flex items-start gap-2"><Check size={16} className="text-primary shrink-0 mt-0.5" /> Evolving routines every 2-3 weeks</li>
                  <li className="flex items-start gap-2"><Check size={16} className="text-primary shrink-0 mt-0.5" /> Full access to 70+ exercise library</li>
                </ul>
                
                <div className="space-y-3 mt-8">
                  <div className="bg-white border-2 border-primary/40 rounded-2xl p-4 flex justify-between items-center relative overflow-visible cursor-pointer hover:border-primary transition-colors shadow-sm">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm whitespace-nowrap">
                      Best Value - Save 57%
                    </div>
                    <div>
                      <div className="font-bold text-lg text-foreground mt-1">Annual</div>
                      <div className="text-xs text-muted-foreground">$3.83 / month</div>
                    </div>
                    <div className="text-right mt-1">
                      <div className="font-bold text-xl text-foreground">$45.99</div>
                      <div className="text-[10px] text-muted-foreground">billed yearly</div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-border/50 rounded-2xl p-4 flex justify-between items-center cursor-pointer hover:bg-neutral-50 transition-colors shadow-sm">
                    <div className="font-bold text-lg text-foreground">Monthly</div>
                    <div className="font-bold text-xl text-foreground">$8.99</div>
                  </div>
                </div>
                
                <div className="text-center mt-5 text-[10px] text-muted-foreground flex items-center justify-center gap-1.5 opacity-80">
                  <Shield size={12} /> Secured with Apple Store
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 mt-auto shrink-0 bg-background pb-safe">
        <Button 
          onClick={handleNext} 
          disabled={!canProceed()}
          className="w-full h-14 rounded-2xl text-lg font-bold shadow-soft transition-transform active:scale-95"
        >
          {step === totalSteps ? "Start My Journey" : "Next"}
          {step < totalSteps && <ChevronRight className="ml-2" size={20} />}
        </Button>
      </div>
    </div>
  );
}
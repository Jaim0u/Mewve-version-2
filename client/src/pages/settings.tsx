import catThumbsUp from "@/assets/mascots/cat_thumbs_up.svg";
import { useAppStore, FitnessLevel, WorkoutStyle, DurationPreference, CardioPreference, MuscleFocus, MainGoal, GymFrequency } from "@/lib/store";
import { ChevronRight, Bell, User, Shield, HelpCircle, LogOut, RefreshCw, Moon, Clock, Dumbbell, Activity, Target, Camera } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Settings() {
  const { state, resetData, updateProfile, regeneratePlan } = useAppStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    age: state.profile.age || (state.profile.ageGroup === "18-24" ? 22 : state.profile.ageGroup === "25-34" ? 28 : 35),
    heightFt: state.profile.height.unit === "ft" ? state.profile.height.ft : Math.floor((state.profile.height.cm / 2.54) / 12),
    heightIn: state.profile.height.unit === "ft" ? state.profile.height.in : Math.round((state.profile.height.cm / 2.54) % 12),
    heightCm: state.profile.height.unit === "cm" ? state.profile.height.cm : Math.round(((state.profile.height.ft * 12) + state.profile.height.in) * 2.54),
    heightUnit: state.profile.height.unit,
    weight: state.profile.weight.value,
    weightUnit: state.profile.weight.unit
  });

  const handleReset = () => {
    if (confirm("Are you sure? This will delete all your progress and reset the app.")) {
      resetData();
      setLocation("/onboarding");
    }
  };

  const handlePrefChange = (key: string, value: string) => {
    updateProfile({ [key]: value });
    regeneratePlan();
    toast({
      title: "Program Regenerated",
      description: "Your workout plan has been updated to match your new preferences.",
    });
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 pb-24 bg-neutral-50 min-h-full">
      <header className="pt-4 mb-2">
        <h1 className="text-3xl font-display font-bold">Settings</h1>
      </header>

      {/* Profile summary */}
      <div className="bg-white p-5 rounded-3xl border border-border/50 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-secondary/30 border-2 border-primary/20 flex items-center justify-center shrink-0 relative">
            {state.profile.profilePicture ? (
              <img src={state.profile.profilePicture} alt="Profile" className="w-full h-full object-cover rounded-full" />
            ) : (
              <img src={catThumbsUp} alt="Default Profile" className="w-[80%] h-[80%] object-contain mt-1" />
            )}
            {isEditingProfile && (
              <label className="absolute -bottom-1 -right-1 z-20 bg-white border border-border/50 text-foreground p-1.5 rounded-full shadow-sm cursor-pointer hover:scale-105 transition-transform flex items-center justify-center">
                <Camera size={14} />
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (e) => updateProfile({ profilePicture: e.target?.result as string });
                      reader.readAsDataURL(file);
                    }
                  }} 
                />
              </label>
            )}
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-lg">{state.profile.name || "Friend"}</h2>
            <p className="text-xs text-muted-foreground">Age: {state.profile.ageGroup} • BMI: {
              (() => {
                let weightInKg = state.profile.weight.value;
                if (state.profile.weight.unit === "lb") weightInKg = weightInKg * 0.45359237;
                
                let heightInMeters = 0;
                if (state.profile.height.unit === "ft") {
                  heightInMeters = ((state.profile.height.ft * 12) + state.profile.height.in) * 0.0254;
                } else {
                  heightInMeters = state.profile.height.cm / 100;
                }
                
                return heightInMeters > 0 ? (weightInKg / (heightInMeters * heightInMeters)).toFixed(1) : "0.0";
              })()
            }</p>
          </div>
          <button 
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="text-xs font-bold text-primary bg-primary/10 px-4 py-2 rounded-full hover:bg-primary/20 transition-colors"
          >
            {isEditingProfile ? "Cancel" : "Update Profile"}
          </button>
        </div>
        
        {isEditingProfile && (
          <div className="pt-4 border-t border-border/50 animate-in slide-in-from-top-2 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Age</label>
                <input 
                  type="number" 
                  min="0"
                  value={editForm.age} 
                  onChange={e => setEditForm({...editForm, age: parseInt(e.target.value) || 0})}
                  className="w-full bg-secondary/50 text-sm font-bold p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Weight</label>
                  <div className="flex gap-1 text-[9px] font-bold text-muted-foreground bg-secondary/50 rounded p-0.5">
                    <button 
                      className={`px-1.5 rounded ${editForm.weightUnit === "lb" ? "bg-white text-foreground shadow-sm" : ""}`}
                      onClick={() => {
                        if (editForm.weightUnit !== "lb") {
                          setEditForm({...editForm, weightUnit: "lb", weight: parseFloat((editForm.weight / 0.45359237).toFixed(1))});
                        }
                      }}
                    >lb</button>
                    <button 
                      className={`px-1.5 rounded ${editForm.weightUnit === "kg" ? "bg-white text-foreground shadow-sm" : ""}`}
                      onClick={() => {
                        if (editForm.weightUnit !== "kg") {
                          setEditForm({...editForm, weightUnit: "kg", weight: parseFloat((editForm.weight * 0.45359237).toFixed(1))});
                        }
                      }}
                    >kg</button>
                  </div>
                </div>
                <input 
                  type="number" 
                  min="0"
                  value={editForm.weight} 
                  onChange={e => setEditForm({...editForm, weight: parseFloat(e.target.value) || 0})}
                  className="w-full bg-secondary/50 text-sm font-bold p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                />
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Height</label>
                <div className="flex gap-1 text-[9px] font-bold text-muted-foreground bg-secondary/50 rounded p-0.5">
                    <button 
                      className={`px-1.5 rounded ${editForm.heightUnit === "ft" ? "bg-white text-foreground shadow-sm" : ""}`}
                      onClick={() => {
                        if (editForm.heightUnit !== "ft") {
                          const totalInches = editForm.heightCm / 2.54;
                          setEditForm({...editForm, heightUnit: "ft", heightFt: Math.floor(totalInches / 12), heightIn: Math.round(totalInches % 12)});
                        }
                      }}
                    >ft/in</button>
                    <button 
                      className={`px-1.5 rounded ${editForm.heightUnit === "cm" ? "bg-white text-foreground shadow-sm" : ""}`}
                      onClick={() => {
                        if (editForm.heightUnit !== "cm") {
                          const totalInches = (editForm.heightFt * 12) + editForm.heightIn;
                          setEditForm({...editForm, heightUnit: "cm", heightCm: Math.round(totalInches * 2.54)});
                        }
                      }}
                    >cm</button>
                  </div>
              </div>
              {editForm.heightUnit === "cm" ? (
                <input 
                  type="number" 
                  min="0"
                  value={editForm.heightCm} 
                  onChange={e => setEditForm({...editForm, heightCm: parseInt(e.target.value) || 0})}
                  className="w-full bg-secondary/50 text-sm font-bold p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                  placeholder="Centimeters"
                />
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="number" 
                    min="0"
                    value={editForm.heightFt} 
                    onChange={e => setEditForm({...editForm, heightFt: parseInt(e.target.value) || 0})}
                    className="w-full bg-secondary/50 text-sm font-bold p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                    placeholder="Feet"
                  />
                  <input 
                    type="number" 
                    min="0"
                    max="11"
                    value={editForm.heightIn} 
                    onChange={e => setEditForm({...editForm, heightIn: parseInt(e.target.value) || 0})}
                    className="w-full bg-secondary/50 text-sm font-bold p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                    placeholder="Inches"
                  />
                </div>
              )}
            </div>
            
            <button 
              onClick={() => {
                let ageGroup = state.profile.ageGroup;
                if (editForm.age < 18) ageGroup = "<18";
                else if (editForm.age <= 24) ageGroup = "18~24";
                else if (editForm.age <= 34) ageGroup = "25~34";
                else if (editForm.age <= 44) ageGroup = "35~44";
                else if (editForm.age <= 54) ageGroup = "45~54";
                else ageGroup = "≥55";

                updateProfile({ 
                  age: editForm.age,
                  ageGroup: ageGroup,
                  weight: { ...state.profile.weight, value: editForm.weight, unit: editForm.weightUnit as "lb" | "kg" },
                  height: { ...state.profile.height, ft: editForm.heightFt, in: editForm.heightIn, cm: editForm.heightCm, unit: editForm.heightUnit as "ft" | "cm" }
                });
                setIsEditingProfile(false);
                toast({ title: "Profile Updated", description: "Your details have been saved and applied." });
              }}
              className="mt-2 w-full bg-foreground text-background font-bold py-3 rounded-xl shadow-sm hover:scale-[1.02] transition-transform"
            >
              Save Profile
            </button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* Program Preferences */}
        <section>
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">Program Preferences</h3>
          <div className="bg-white rounded-3xl border border-border/50 shadow-sm overflow-hidden divide-y divide-border/40">
            
            {/* Weight Unit Preference */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Dumbbell size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Weight Unit</span>
              </div>
              <div className="flex bg-secondary/50 rounded-xl p-1">
                 <button 
                    onClick={() => updateProfile({ weightUnit: "lb" })}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${state.profile.weightUnit === "lb" || !state.profile.weightUnit ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                 >
                    lbs
                 </button>
                 <button 
                    onClick={() => updateProfile({ weightUnit: "kg" })}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${state.profile.weightUnit === "kg" ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                 >
                    kg
                 </button>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Target size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Experience Level</span>
              </div>
              <select 
                value={state.profile.level} 
                onChange={(e) => handlePrefChange('level', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="Complete Beginner">Complete Beginner</option>
                <option value="Some Experience">Some Experience</option>
                <option value="Comfortable">Comfortable</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Main Goal</span>
              </div>
              <select 
                value={state.profile.goal} 
                onChange={(e) => handlePrefChange('goal', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="Build Muscle">Build Muscle</option>
                <option value="Get Toned">Get Toned</option>
                <option value="Feel Healthier">Feel Healthier</option>
                <option value="Lose Weight">Lose Weight</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <RefreshCw size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Muscle Focus</span>
              </div>
              <select 
                value={state.profile.focus} 
                onChange={(e) => handlePrefChange('focus', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="Full Body">Full Body</option>
                <option value="Glutes & Legs">Glutes & Legs</option>
                <option value="Upper Body & Core">Upper Body & Core</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <RefreshCw size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Weekly Frequency</span>
              </div>
              <select 
                value={state.profile.frequency} 
                onChange={(e) => handlePrefChange('frequency', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="2 days">2 Days / Week</option>
                <option value="3 days">3 Days / Week</option>
                <option value="4 days">4 Days / Week</option>
                <option value="5+ days">5+ Days / Week</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Workout Length</span>
              </div>
              <select 
                value={state.profile.duration} 
                onChange={(e) => handlePrefChange('duration', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="30 mins">30 mins</option>
                <option value="45 mins">45 mins</option>
                <option value="60 mins+">60 mins+</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Dumbbell size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Preferred Style</span>
              </div>
              <select 
                value={state.profile.style} 
                onChange={(e) => handlePrefChange('style', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="Standard Trainer">Standard Trainer</option>
                <option value="Simple & Quick">Simple & Quick</option>
                <option value="Machine Only">Machine Only</option>
                <option value="Dumbbells Only">Dumbbells Only</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity size={20} className="text-muted-foreground" />
                <span className="font-medium text-sm">Cardio Pref</span>
              </div>
              <select 
                value={state.profile.cardio} 
                onChange={(e) => handlePrefChange('cardio', e.target.value)}
                className="bg-secondary/50 text-xs font-bold text-foreground p-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/50 text-right w-[140px]"
              >
                <option value="Light">Light / Normal</option>
                <option value="Heavy">Heavy Cardio</option>
                <option value="None">None</option>
              </select>
            </div>

          </div>
          <p className="text-xs text-muted-foreground mt-2 px-3 italic flex items-center gap-1">
             <RefreshCw size={12} />
             Changes save instantly and auto-regenerate your plan.
          </p>
        </section>

        {/* Notifications */}
        <section>
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">Reminders</h3>
          <div className="bg-white rounded-3xl border border-border/50 shadow-sm overflow-hidden divide-y divide-border/40">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell size={20} className="text-primary" />
                <div>
                  <span className="font-medium block">Workout Reminders</span>
                  <span className="text-[11px] text-muted-foreground">Gentle nudge on training days</span>
                </div>
              </div>
              <Switch checked={state.profile.workoutReminders ?? true} onCheckedChange={(v) => updateProfile({ workoutReminders: v })} />
            </div>
            
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Moon size={20} className="text-blue-500" />
                <div>
                  <span className="font-medium block">Rest Day Check-ins</span>
                  <span className="text-[11px] text-muted-foreground">A small reminder to recover</span>
                </div>
              </div>
              <Switch checked={state.profile.restDayNotifications ?? true} onCheckedChange={(v) => updateProfile({ restDayNotifications: v })} />
            </div>
          </div>
        </section>

        {/* Support */}
        <section>
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">Support & Legal</h3>
          <div className="bg-white rounded-3xl border border-border/50 shadow-sm overflow-hidden divide-y divide-border/40">
            <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-neutral-50 transition-colors">
              <div className="flex items-center gap-3">
                <HelpCircle size={20} className="text-muted-foreground" />
                <span className="font-medium">Help Center</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </div>
            <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-neutral-50 transition-colors">
              <div className="flex items-center gap-3">
                <Shield size={20} className="text-muted-foreground" />
                <span className="font-medium">Privacy Policy</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </div>
          </div>
        </section>
        
        {/* Danger Zone */}
        <section className="pt-4">
          <button 
            onClick={handleReset}
            className="w-full bg-white text-destructive border border-destructive/20 p-4 rounded-2xl flex items-center justify-center gap-2 font-bold shadow-sm"
          >
            <LogOut size={20} />
            Reset App Data
          </button>
          <p className="text-center text-xs text-muted-foreground mt-4">Mewve MVP v1.2.0</p>
        </section>
      </div>
    </div>
  );
}
import { useAppStore } from "@/lib/store";
import {
  Trophy, Flame, Calendar, Award, Droplets, Target,
  Star, Zap, Activity, Dumbbell, Sparkles, Heart
} from "lucide-react";
import catCheer from "@/assets/cat-cheer.png";
import catGreeting from "@/assets/cat-greeting.png";
import {
  BarChart, Bar, XAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, YAxis, CartesianGrid
} from "recharts";

function getReflection(workouts: number, streak: number) {
  if (workouts === 0) return {
    headline: "Your journey starts now.",
    body: "Every habit begins with a first step. You're right at the start of something meaningful.",
  };
  if (workouts < 3) return {
    headline: "You've already shown up.",
    body: "That matters more than you think. Every session builds the habit that carries you forward.",
  };
  if (workouts < 10) return {
    headline: "You're building your routine.",
    body: "Consistency is the real goal. You keep coming back — and that's everything.",
  };
  if (streak >= 7) return {
    headline: "Your momentum is real.",
    body: "A streak like this is no accident. You're building something that lasts.",
  };
  return {
    headline: "You're becoming someone who shows up.",
    body: "That's the quiet magic of consistency — you're building trust in yourself, not just fitness.",
  };
}

function getStreakNote(streak: number) {
  if (streak === 0) return "Start today";
  if (streak < 3) return "Keep going";
  if (streak < 7) return "Momentum is building";
  if (streak < 14) return "You're on a roll";
  return "Truly unstoppable";
}

function getWeekNote(thisWeek: number) {
  if (thisWeek === 0) return "This week awaits";
  if (thisWeek === 1) return "A beautiful start";
  if (thisWeek < 3) return "You're showing up";
  return "Strong week";
}

export default function Progress() {
  const { state } = useAppStore();
  const wc = state.workoutsCompleted;
  const sk = state.streak;
  const thisWeek = Math.max(0, wc % 5 || (wc > 0 ? Math.min(wc, 4) : 0));

  type AchievementDef = {
    id: string;
    title: string;
    tagline: string;
    story: string;
    icon: React.ReactNode;
    req: boolean;
    needsMore: number;
    color: string;
    bg: string;
    ringColor: string;
  };

  const achievements: AchievementDef[] = [
    {
      id: "setup", title: "First Step",
      tagline: "Your journey started here.",
      story: "You completed your setup — the hardest step is simply beginning.",
      icon: <Award size={18} />, req: true, needsMore: 0,
      color: "text-yellow-600", bg: "bg-yellow-50", ringColor: "ring-yellow-200",
    },
    {
      id: "w1", title: "First Workout",
      tagline: "You showed up.",
      story: "One session done. You proved to yourself that you can do it.",
      icon: <Trophy size={18} />, req: wc >= 1, needsMore: Math.max(0, 1 - wc),
      color: "text-orange-500", bg: "bg-orange-50", ringColor: "ring-orange-200",
    },
    {
      id: "water", title: "Hydration Hero",
      tagline: "You're caring for yourself.",
      story: "Logging your water is a small act of self-respect. Keep it going.",
      icon: <Droplets size={18} />,
      req: (state.hydration?.entries.length ?? 0) > 0 || state.waterGlasses > 0,
      needsMore: 0,
      color: "text-cyan-600", bg: "bg-cyan-50", ringColor: "ring-cyan-200",
    },
    {
      id: "w3", title: "Getting Started",
      tagline: "Consistency begins.",
      story: "Three workouts means you've come back — twice. That's the hardest part.",
      icon: <Star size={18} />, req: wc >= 3, needsMore: Math.max(0, 3 - wc),
      color: "text-violet-500", bg: "bg-violet-50", ringColor: "ring-violet-200",
    },
    {
      id: "s3", title: "On Fire",
      tagline: "Beautiful consistency.",
      story: "A 3-day streak means you chose yourself three days in a row.",
      icon: <Flame size={18} />, req: sk >= 3, needsMore: Math.max(0, 3 - sk),
      color: "text-rose-500", bg: "bg-rose-50", ringColor: "ring-rose-200",
    },
    {
      id: "profile", title: "Profile Polished",
      tagline: "You made it personal.",
      story: "Personalizing your profile means this app is truly yours now.",
      icon: <Target size={18} />, req: !!state.profile.age, needsMore: 0,
      color: "text-purple-500", bg: "bg-purple-50", ringColor: "ring-purple-200",
    },
    {
      id: "w5", title: "Consistency",
      tagline: "A habit is forming.",
      story: "Five sessions in. You're not just trying — you're doing.",
      icon: <Activity size={18} />, req: wc >= 5, needsMore: Math.max(0, 5 - wc),
      color: "text-green-600", bg: "bg-green-50", ringColor: "ring-green-200",
    },
    {
      id: "s7", title: "Unstoppable",
      tagline: "Your routine is real.",
      story: "Seven days without stopping. Your routine is becoming part of you.",
      icon: <Flame size={18} />, req: sk >= 7, needsMore: Math.max(0, 7 - sk),
      color: "text-red-500", bg: "bg-red-50", ringColor: "ring-red-200",
    },
    {
      id: "pr1", title: "First PR",
      tagline: "Stronger every session.",
      story: "Your first personal record. Your body is responding. Keep going.",
      icon: <Zap size={18} />, req: wc >= 5, needsMore: Math.max(0, 5 - wc),
      color: "text-amber-500", bg: "bg-amber-50", ringColor: "ring-amber-200",
    },
    {
      id: "w10", title: "Double Digits",
      tagline: "You're in the groove.",
      story: "Ten workouts. You've crossed from trying into actually doing.",
      icon: <Trophy size={18} />, req: wc >= 10, needsMore: Math.max(0, 10 - wc),
      color: "text-orange-600", bg: "bg-orange-50", ringColor: "ring-orange-200",
    },
    {
      id: "s14", title: "Habit Builder",
      tagline: "Two weeks strong.",
      story: "Two weeks of showing up. This is how habits become part of who you are.",
      icon: <Flame size={18} />, req: sk >= 14, needsMore: Math.max(0, 14 - sk),
      color: "text-red-600", bg: "bg-red-50", ringColor: "ring-red-200",
    },
    {
      id: "w20", title: "Dedication",
      tagline: "This is who you are now.",
      story: "Twenty workouts. You didn't just start — you kept going.",
      icon: <Star size={18} />, req: wc >= 20, needsMore: Math.max(0, 20 - wc),
      color: "text-blue-500", bg: "bg-blue-50", ringColor: "ring-blue-200",
    },
    {
      id: "s30", title: "Monthly Master",
      tagline: "A month of commitment.",
      story: "Thirty days. You've built something most people never do.",
      icon: <Flame size={18} />, req: sk >= 30, needsMore: Math.max(0, 30 - sk),
      color: "text-red-600", bg: "bg-red-50", ringColor: "ring-red-200",
    },
    {
      id: "w50", title: "Half Century",
      tagline: "Fifty sessions of you.",
      story: "Fifty workouts. You're not just fit — you're committed.",
      icon: <Trophy size={18} />, req: wc >= 50, needsMore: Math.max(0, 50 - wc),
      color: "text-orange-600", bg: "bg-orange-50", ringColor: "ring-orange-200",
    },
    {
      id: "w100", title: "Century Club",
      tagline: "A hundred moments of showing up.",
      story: "One hundred. That's not a workout count. That's a lifestyle.",
      icon: <Award size={18} />, req: wc >= 100, needsMore: Math.max(0, 100 - wc),
      color: "text-yellow-600", bg: "bg-yellow-50", ringColor: "ring-yellow-200",
    },
  ];

  const unlocked = achievements.filter(a => a.req);
  const almostThere = achievements.filter(a => !a.req && a.needsMore > 0 && a.needsMore <= 5);
  const locked = achievements.filter(a => !a.req && (a.needsMore > 5 || a.needsMore === 0));

  const reflection = getReflection(wc, sk);

  const currentWeight = state.profile.weight.value;
  const weightData = [
    { name: "W1", weight: currentWeight + 2 },
    { name: "W2", weight: currentWeight + 1 },
    { name: "W3", weight: currentWeight + 0.5 },
    { name: "Now", weight: currentWeight },
  ];
  const workoutData = [
    { name: "W1", workouts: 1 },
    { name: "W2", workouts: 2 },
    { name: "W3", workouts: 3 },
    { name: "This Wk", workouts: Math.max(1, thisWeek) },
  ];

  return (
    <div className="animate-in fade-in duration-500 pb-28 bg-neutral-50 min-h-full">

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="px-5 pt-6 pb-2">
        <h1 className="text-3xl font-display font-bold text-foreground">Your Progress</h1>
        <p className="text-sm text-muted-foreground mt-1">You're building more than fitness.</p>
      </div>

      {/* ── Hero Progress Card ──────────────────────────────────── */}
      <div className="px-5 pt-3">
        <div className="relative rounded-[32px] overflow-hidden bg-primary/10 border border-primary/15 shadow-soft p-7">
          {/* Ambient glow */}
          <div className="absolute -top-8 -right-8 w-40 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex items-center gap-6">
            {/* Medallion cat */}
            <div className="relative shrink-0">
              <div className="w-[88px] h-[88px] rounded-full bg-white shadow-soft flex items-center justify-center ring-4 ring-primary/20">
                <img src={catCheer} alt="Cat" className="w-[68px] h-[68px] object-contain" />
              </div>
              {wc > 0 && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-sm">
                  <Sparkles size={12} className="text-white" />
                </div>
              )}
            </div>

            {/* Text */}
            <div className="flex-1">
              <div className="text-[46px] font-display font-bold text-primary-foreground leading-none">
                {wc}
              </div>
              <div className="text-[11px] font-bold text-primary-foreground/60 uppercase tracking-widest mt-0.5 mb-2">
                Workouts Completed
              </div>
              <p className="text-[13px] text-primary-foreground/80 font-medium leading-snug">
                {reflection.headline}
              </p>
            </div>
          </div>

          {/* Supporting line */}
          <p className="relative z-10 text-xs text-muted-foreground mt-4 leading-relaxed border-t border-primary/10 pt-4">
            {reflection.body}
          </p>
        </div>
      </div>

      {/* ── Quick Stats Row ─────────────────────────────────────── */}
      <div className="px-5 pt-4 grid grid-cols-2 gap-3">
        <div className="bg-white rounded-[22px] p-4 shadow-sm border border-border/40 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
              <Flame size={15} className="text-rose-400" />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Streak</span>
          </div>
          <div className="text-[26px] font-display font-bold text-foreground leading-none">
            {sk}<span className="text-sm font-medium text-muted-foreground ml-1">days</span>
          </div>
          <p className="text-[11px] text-muted-foreground">{getStreakNote(sk)}</p>
        </div>

        <div className="bg-white rounded-[22px] p-4 shadow-sm border border-border/40 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
              <Calendar size={15} className="text-blue-400" />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">This Week</span>
          </div>
          <div className="text-[26px] font-display font-bold text-foreground leading-none">
            {thisWeek}<span className="text-sm font-medium text-muted-foreground ml-1">sessions</span>
          </div>
          <p className="text-[11px] text-muted-foreground">{getWeekNote(thisWeek)}</p>
        </div>
      </div>

      {/* ── Weekly Reflection ───────────────────────────────────── */}
      <div className="px-5 pt-4">
        <div className="bg-white rounded-[22px] p-4 shadow-sm border border-border/40 flex items-center gap-4">
          <img src={catGreeting} alt="cat" className="w-10 h-10 object-contain shrink-0 opacity-90" />
          <div>
            <p className="text-[13px] font-display font-bold text-foreground leading-snug">
              You're building more than fitness.
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
              Every session is an act of trust in yourself. That compounds.
            </p>
          </div>
        </div>
      </div>

      {/* ── Stats & Trends ──────────────────────────────────────── */}
      <div className="px-5 pt-6">
        <h2 className="text-[17px] font-display font-bold text-foreground mb-3">Stats & Trends</h2>

        {/* Workouts chart */}
        <div className="bg-white rounded-[22px] p-5 shadow-sm border border-border/40 mb-3">
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <Activity size={15} className="text-primary-foreground" />
              <h3 className="text-[13px] font-bold text-foreground">Workouts Over Time</h3>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">You've been showing up more each week.</p>
          </div>
          <div className="h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workoutData} barCategoryGap="35%">
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#aaa", fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.03)" }}
                  contentStyle={{
                    borderRadius: "14px", border: "none",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="workouts" fill="#f9a8d4" radius={[8, 8, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strength progress empty state */}
        <div className="bg-white rounded-[22px] p-5 shadow-sm border border-border/40 mb-3">
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <Dumbbell size={15} className="text-violet-400" />
              <h3 className="text-[13px] font-bold text-foreground">Strength Progress</h3>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Your milestones will appear here as you log.</p>
          </div>
          <div className="flex flex-col items-center py-6 gap-3 bg-primary/[0.04] rounded-2xl border border-primary/8">
            <img src={catGreeting} alt="cat" className="w-10 h-10 object-contain opacity-60" />
            <p className="text-[12px] text-muted-foreground font-medium text-center leading-snug max-w-[200px]">
              Your strength story will grow here.<br />Keep logging sessions to unlock your PRs.
            </p>
          </div>
        </div>

        {/* Weight trend */}
        <div className="bg-white rounded-[22px] p-5 shadow-sm border border-border/40">
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <Heart size={15} className="text-green-400" />
              <h3 className="text-[13px] font-bold text-foreground">Weight Trend ({state.profile.weightUnit})</h3>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">A gentle view of your progress over time.</p>
          </div>
          <div className="h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="#f5f0ee" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#aaa", fontWeight: 600 }}
                />
                <YAxis hide domain={["dataMin - 3", "dataMax + 3"]} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "14px", border: "none",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#86efac"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#86efac", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Achievements ────────────────────────────────────────── */}
      <div className="px-5 pt-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-display font-bold text-foreground">Achievements</h2>
          <span className="text-[11px] font-bold text-primary-foreground bg-primary/15 px-3 py-1 rounded-full">
            {unlocked.length} / {achievements.length} earned
          </span>
        </div>

        {/* Badge shelf — earned */}
        {unlocked.length > 0 && (
          <div className="mb-5">
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Earned</p>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {unlocked.map(a => (
                <div key={a.id} className="flex flex-col items-center gap-1.5 shrink-0 w-[68px]">
                  <div className={`w-12 h-12 rounded-full ${a.bg} ${a.color} flex items-center justify-center ring-2 ${a.ringColor} shadow-sm`}>
                    {a.icon}
                  </div>
                  <span className="text-[10px] font-bold text-foreground text-center leading-tight line-clamp-2">
                    {a.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Almost there */}
        {almostThere.length > 0 && (
          <div className="mb-5">
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Almost There ✨</p>
            <div className="space-y-2">
              {almostThere.map(a => (
                <div key={a.id} className="bg-white rounded-[18px] p-4 border border-border/40 shadow-sm flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full ${a.bg} ${a.color} flex items-center justify-center shrink-0 opacity-70`}>
                    {a.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-foreground">{a.title}</h4>
                      <span className="text-[10px] font-bold text-primary-foreground bg-primary/10 px-2 py-0.5 rounded-full shrink-0 ml-2">
                        {a.needsMore} to go
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{a.tagline}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Unlocked detail cards */}
        {unlocked.length > 0 && (
          <div className="mb-5">
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Your Story</p>
            <div className="space-y-2">
              {unlocked.map(a => (
                <div key={a.id} className={`rounded-[18px] p-4 border flex items-start gap-3 ${a.bg} border-transparent`}>
                  <div className={`w-10 h-10 rounded-full bg-white/70 ${a.color} flex items-center justify-center shrink-0 ring-1 ${a.ringColor}`}>
                    {a.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">{a.title}</h4>
                    <p className="text-[11px] text-foreground/60 mt-0.5 leading-snug">{a.story}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locked — softened */}
        {locked.length > 0 && (
          <div>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Still to Earn</p>
            <div className="grid grid-cols-3 gap-2">
              {locked.map(a => (
                <div key={a.id} className="bg-white rounded-[16px] p-3 border border-border/30 flex flex-col items-center gap-1.5 opacity-50">
                  <div className="w-9 h-9 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center">
                    {a.icon}
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground text-center leading-tight line-clamp-2">
                    {a.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

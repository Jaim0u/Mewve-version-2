import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Settings2, Droplets, RotateCcw, Trash2, Sparkles, TrendingUp, Flame, Clock, Plus } from "lucide-react";
import { useAppStore } from "@/lib/store";
import catMascot from "@/assets/cat-mascot.png";

const QUICK_AMOUNTS = [150, 250, 500, 750];

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatMl(ml: number) {
  return ml >= 1000 ? `${(ml / 1000).toFixed(1)}L` : `${ml}ml`;
}

function CircularProgress({ pct, totalMl, goalMl, goalReached }: {
  pct: number;
  totalMl: number;
  goalMl: number;
  goalReached: boolean;
}) {
  const R = 88;
  const circ = 2 * Math.PI * R;
  const offset = circ * (1 - Math.min(pct, 1));

  return (
    <div className="relative flex items-center justify-center" style={{ width: 220, height: 220 }}>
      <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
        <defs>
          <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f9a8d4" />
            <stop offset="100%" stopColor="#e879a8" />
          </linearGradient>
          <linearGradient id="goalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r={R} fill="none" stroke="#fce7f3" strokeWidth="13" />
        <circle
          cx="110"
          cy="110"
          r={R}
          fill="none"
          stroke={goalReached ? "url(#goalGrad)" : "url(#waterGrad)"}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.5s ease" }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
        <AnimatePresence mode="wait">
          {goalReached ? (
            <motion.div
              key="goal"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center"
            >
              <span className="text-3xl mb-1">🎉</span>
              <span className="text-sm font-bold text-green-600">Goal reached!</span>
            </motion.div>
          ) : (
            <motion.div
              key="progress"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center"
            >
              <img src={catMascot} alt="cat" className="w-14 h-14 object-contain" />
              <div className="text-2xl font-display font-bold text-foreground leading-none mt-1">
                {formatMl(totalMl)}
              </div>
              <div className="text-[11px] text-muted-foreground font-medium mt-0.5">
                of {formatMl(goalMl)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function GoalModal({ current, onSave, onClose }: {
  current: number;
  onSave: (ml: number) => void;
  onClose: () => void;
}) {
  const presets = [1500, 2000, 2500, 3000];
  const [selected, setSelected] = useState(current);
  const [custom, setCustom] = useState("");

  const handleSave = () => {
    const val = custom ? parseInt(custom) : selected;
    if (val >= 500 && val <= 5000) {
      onSave(val);
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        className="w-full max-w-[390px] bg-white rounded-t-[32px] p-6 pb-10 space-y-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-border rounded-full mx-auto" />
        <div>
          <h3 className="text-xl font-display font-bold">Daily Goal</h3>
          <p className="text-sm text-muted-foreground mt-1">Choose how much water you aim for each day.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {presets.map(p => (
            <button
              key={p}
              onClick={() => { setSelected(p); setCustom(""); }}
              className={`h-14 rounded-2xl font-bold text-sm transition-all ${
                selected === p && !custom
                  ? "bg-primary text-primary-foreground shadow-md scale-[1.03]"
                  : "bg-secondary text-foreground hover:bg-primary/20"
              }`}
            >
              {formatMl(p)}
              {p === 2000 && <span className="block text-[10px] opacity-70 font-medium">Recommended</span>}
            </button>
          ))}
        </div>

        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Custom Amount</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={500}
              max={5000}
              placeholder="e.g. 1800"
              value={custom}
              onChange={e => { setCustom(e.target.value); setSelected(0); }}
              className="flex-1 h-12 rounded-2xl border border-border bg-secondary/50 px-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="text-sm text-muted-foreground font-medium">ml</span>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full h-14 bg-primary text-primary-foreground rounded-2xl font-bold text-base shadow-md hover:scale-[1.02] active:scale-95 transition-all"
        >
          Save Goal
        </button>
      </motion.div>
    </motion.div>
  );
}

function CustomAmountModal({ onAdd, onClose }: { onAdd: (ml: number) => void; onClose: () => void }) {
  const [val, setVal] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const n = parseInt(val);
    if (n >= 50 && n <= 2000) {
      onAdd(n);
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        className="w-full max-w-[390px] bg-white rounded-t-[32px] p-6 pb-10 space-y-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-border rounded-full mx-auto" />
        <h3 className="text-xl font-display font-bold">Custom Amount</h3>
        <div className="flex items-center gap-3">
          <input
            ref={inputRef}
            autoFocus
            type="number"
            min={50}
            max={2000}
            placeholder="250"
            value={val}
            onChange={e => setVal(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            className="flex-1 h-14 rounded-2xl border border-border bg-secondary/50 px-4 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <span className="text-sm text-muted-foreground font-medium">ml</span>
        </div>
        <button
          onClick={handleAdd}
          className="w-full h-14 bg-primary text-primary-foreground rounded-2xl font-bold text-base shadow-md hover:scale-[1.02] active:scale-95 transition-all"
        >
          Add Drink
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function Hydration() {
  const [, setLocation] = useLocation();
  const { state, logWaterMl, removeWaterEntry, undoLastWaterEntry, setWaterGoal } = useAppStore();
  const { hydration } = state;

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const totalMl = hydration.entries.reduce((sum, e) => sum + e.amountMl, 0);
  const pct = totalMl / hydration.dailyGoalMl;
  const remaining = Math.max(0, hydration.dailyGoalMl - totalMl);
  const goalReached = totalMl >= hydration.dailyGoalMl;

  const handleAdd = (amount: number) => {
    logWaterMl(amount);
  };

  const weeklyAvg = hydration.weeklyTotals.length > 0
    ? Math.round(hydration.weeklyTotals.reduce((s, d) => s + d.totalMl, 0) / hydration.weeklyTotals.length)
    : null;

  const now = new Date();
  const hourFraction = (now.getHours() * 60 + now.getMinutes()) / (24 * 60);
  const expectedMl = Math.round(hydration.dailyGoalMl * hourFraction);
  const paceStatus = totalMl >= expectedMl ? "ahead" : totalMl >= expectedMl * 0.8 ? "on track" : "behind";

  const lastEntry = hydration.entries[0];
  const minutesSinceLast = lastEntry
    ? Math.round((Date.now() - new Date(lastEntry.timestamp).getTime()) / 60000)
    : null;

  const nextDrinkSuggestion = () => {
    if (goalReached) return null;
    if (minutesSinceLast === null) return "Start your hydration journey 💧";
    if (minutesSinceLast < 60) return null;
    if (minutesSinceLast < 120) return "A sip sounds great right now ✨";
    return "You haven't had water in a while — time to refuel 💧";
  };

  const suggestion = nextDrinkSuggestion();

  return (
    <div className="min-h-full bg-neutral-50 pb-32">
      <div className="bg-white border-b border-border/50 px-5 py-4 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md bg-white/90">
        <button onClick={() => setLocation("/")} className="w-9 h-9 flex items-center justify-center rounded-full bg-secondary hover:bg-secondary/80 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-display font-bold text-lg">Hydration</h1>
        <button
          onClick={() => setShowGoalModal(true)}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-secondary hover:bg-secondary/80 transition-colors"
        >
          <Settings2 size={18} />
        </button>
      </div>

      <div className="px-5 pt-6 space-y-6">

        {/* Circular Progress + Stats */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-border/50 flex flex-col items-center gap-5">
          <CircularProgress pct={pct} totalMl={totalMl} goalMl={hydration.dailyGoalMl} goalReached={goalReached} />

          <div className="grid grid-cols-3 gap-3 w-full">
            <div className="bg-secondary/40 rounded-2xl p-3 text-center">
              <div className="text-base font-display font-bold text-foreground">{Math.round(pct * 100)}%</div>
              <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide mt-0.5">Done</div>
            </div>
            <div className="bg-secondary/40 rounded-2xl p-3 text-center">
              <div className="text-base font-display font-bold text-foreground">{formatMl(remaining)}</div>
              <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide mt-0.5">Left</div>
            </div>
            <div className="bg-secondary/40 rounded-2xl p-3 text-center">
              <div className="text-base font-display font-bold text-foreground">{hydration.streak}d</div>
              <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide mt-0.5">Streak</div>
            </div>
          </div>
        </div>

        {/* Pace / Suggestion Banner */}
        <AnimatePresence>
          {suggestion && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex items-center gap-3"
            >
              <Droplets size={18} className="text-blue-400 shrink-0" />
              <p className="text-sm text-blue-700 font-medium">{suggestion}</p>
            </motion.div>
          )}
          {goalReached && (
            <motion.div
              key="goal-banner"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-50 border border-green-100 rounded-2xl px-4 py-3 flex items-center gap-3"
            >
              <Sparkles size={18} className="text-green-500 shrink-0" />
              <p className="text-sm text-green-700 font-medium">You've hit your goal today. Amazing work! 🌿</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Add */}
        <div className="bg-white rounded-[28px] p-5 shadow-sm border border-border/50 space-y-4">
          <h2 className="font-display font-bold text-base">Add a drink</h2>
          <div className="grid grid-cols-4 gap-2">
            {QUICK_AMOUNTS.map(amt => (
              <motion.button
                key={amt}
                whileTap={{ scale: 0.92 }}
                onClick={() => handleAdd(amt)}
                className="flex flex-col items-center justify-center h-16 rounded-2xl bg-primary/10 hover:bg-primary/20 active:bg-primary/30 transition-colors border border-primary/10"
              >
                <Droplets size={16} className="text-primary mb-1" />
                <span className="text-xs font-bold text-primary-foreground">{formatMl(amt)}</span>
              </motion.button>
            ))}
          </div>

          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowCustomModal(true)}
              className="flex-1 h-11 rounded-2xl bg-secondary text-foreground text-sm font-bold flex items-center justify-center gap-2 hover:bg-secondary/80 transition-colors"
            >
              <Plus size={16} /> Custom
            </motion.button>
            {hydration.entries.length > 0 && (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={undoLastWaterEntry}
                className="h-11 px-4 rounded-2xl bg-secondary text-foreground text-sm font-bold flex items-center justify-center gap-2 hover:bg-secondary/80 transition-colors"
              >
                <RotateCcw size={16} /> Undo
              </motion.button>
            )}
          </div>
        </div>

        {/* Insights */}
        <div className="bg-white rounded-[28px] p-5 shadow-sm border border-border/50 space-y-4">
          <h2 className="font-display font-bold text-base">Your Patterns</h2>
          <div className="grid grid-cols-1 gap-3">

            <div className="flex items-center gap-3 bg-secondary/40 rounded-2xl px-4 py-3">
              <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                <TrendingUp size={16} className="text-orange-500" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">
                  {paceStatus === "ahead" && "Ahead of pace 🌟"}
                  {paceStatus === "on track" && "Right on track ✨"}
                  {paceStatus === "behind" && "A little behind ☁️"}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Expected {formatMl(expectedMl)} by now
                </div>
              </div>
            </div>

            {weeklyAvg !== null && (
              <div className="flex items-center gap-3 bg-secondary/40 rounded-2xl px-4 py-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <Droplets size={16} className="text-blue-500" />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">{formatMl(weeklyAvg)} average</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Your typical daily intake</div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 bg-secondary/40 rounded-2xl px-4 py-3">
              <div className="w-9 h-9 rounded-full bg-pink-100 flex items-center justify-center shrink-0">
                <Flame size={16} className="text-pink-500" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">{hydration.streak} day streak</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {hydration.streak === 0 ? "Hit your goal today to start one!" : "Keep it going 🔥"}
                </div>
              </div>
            </div>

            {minutesSinceLast !== null && (
              <div className="flex items-center gap-3 bg-secondary/40 rounded-2xl px-4 py-3">
                <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                  <Clock size={16} className="text-violet-500" />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">
                    {minutesSinceLast < 60
                      ? `${minutesSinceLast}m since last drink`
                      : `${Math.round(minutesSinceLast / 60)}h since last drink`}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {minutesSinceLast < 90 ? "Good pace!" : "Consider another sip soon."}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Today's Log */}
        <div className="bg-white rounded-[28px] p-5 shadow-sm border border-border/50 space-y-3">
          <h2 className="font-display font-bold text-base">Today's Log</h2>

          {hydration.entries.length === 0 ? (
            <div className="flex flex-col items-center py-8 gap-3">
              <img src={catMascot} alt="cat" className="w-16 h-16 object-contain opacity-60" />
              <p className="text-sm text-muted-foreground text-center font-medium">
                No drinks logged yet.<br />Start with a glass of water! 💧
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {hydration.entries.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -16, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: "auto" }}
                  exit={{ opacity: 0, x: 16, height: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="flex items-center gap-3 py-3 border-b border-border/30 last:border-0"
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${i === 0 ? "bg-primary/20" : "bg-secondary/60"}`}>
                    <Droplets size={16} className={i === 0 ? "text-primary-foreground" : "text-muted-foreground"} />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-foreground">{formatMl(entry.amountMl)}</div>
                    <div className="text-xs text-muted-foreground">{formatTime(entry.timestamp)}</div>
                  </div>
                  <button
                    onClick={() => removeWaterEntry(entry.id)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Weekly history mini-chart */}
        {hydration.weeklyTotals.length > 0 && (
          <div className="bg-white rounded-[28px] p-5 shadow-sm border border-border/50 space-y-4">
            <h2 className="font-display font-bold text-base">Past 7 Days</h2>
            <div className="flex items-end gap-2 h-20">
              {hydration.weeklyTotals.slice(0, 7).reverse().map((d, i) => {
                const barPct = Math.min(d.totalMl / hydration.dailyGoalMl, 1);
                const hitGoal = d.totalMl >= hydration.dailyGoalMl;
                const label = new Date(d.date).toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex flex-col justify-end" style={{ height: 64 }}>
                      <div
                        className={`w-full rounded-t-lg transition-all ${hitGoal ? "bg-green-300" : "bg-primary/40"}`}
                        style={{ height: `${Math.max(barPct * 64, 4)}px` }}
                      />
                    </div>
                    <span className="text-[9px] text-muted-foreground font-bold">{label}</span>
                  </div>
                );
              })}
              <div className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col justify-end" style={{ height: 64 }}>
                  <div
                    className="w-full rounded-t-lg bg-primary transition-all"
                    style={{ height: `${Math.max(pct * 64, 4)}px` }}
                  />
                </div>
                <span className="text-[9px] text-primary-foreground font-bold">Today</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <div className="w-3 h-3 rounded-sm bg-green-300" />
              <span>Goal hit</span>
              <div className="w-3 h-3 rounded-sm bg-primary/40 ml-2" />
              <span>Partial</span>
            </div>
          </div>
        )}

      </div>

      <AnimatePresence>
        {showGoalModal && (
          <GoalModal
            current={hydration.dailyGoalMl}
            onSave={setWaterGoal}
            onClose={() => setShowGoalModal(false)}
          />
        )}
        {showCustomModal && (
          <CustomAmountModal
            onAdd={handleAdd}
            onClose={() => setShowCustomModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

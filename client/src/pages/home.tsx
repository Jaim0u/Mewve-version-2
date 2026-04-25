import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Link, useLocation } from "wouter";
import {
  Play, Droplets, ChevronRight, Flame, Target, Clock,
  Calendar, CheckCircle2, Moon, Lock, Info, X, Plus
} from "lucide-react";
import { motion } from "framer-motion";
import catGreeting from "@/assets/cat-greeting.png";
import catCheer from "@/assets/cat-cheer.png";
import mochiHero from "@assets/IMG_7032_1776937284450.png";
import mochiWorkout from "@assets/IMG_7055_1776937284450.png";
import mochiRest from "@assets/IMG_7056_1776937284450.png";
import flowerSakura from "@assets/IMG_7057_1776937284450.png";

// Derive monogram initials from a free-form display name
const getInitials = (name?: string): string => {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return "·";
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0][0].toUpperCase();
};
import { MASCOT_NAME } from "@/lib/constants";
import { getOrPickDailyNote, currentTimeOfDay, isNewUser, shouldAnimateDailyNoteToday, isDailyNoteRead, markDailyNoteRead } from "@/lib/dailyNoteMessages";
import { DailyNoteExpanded } from "@/components/DailyNoteExpanded";

// TODO: replace with illustrated moon asset (Mochi art style)
const CrescentMoon = ({ size = 12, color, opacity = 1 }: { size?: number; color: string; opacity?: number }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill={color} style={{ opacity }} aria-hidden="true">
    <path d="M9 3 A 4.5 4.5 0 1 0 9 9 A 3.5 3.5 0 1 1 9 3 Z" />
  </svg>
);

// Light haptic tick — silently no-ops on platforms without vibration
const triggerLightHaptic = () => {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(10);
    }
  } catch {
    /* haptics unsupported — skip silently */
  }
};

// Sparkle SVGs — easy to swap for custom illustrated assets later
const SparkleStar = ({ size, color, opacity = 1 }: { size: number; color: string; opacity?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ opacity }} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
  </svg>
);

function fmtMl(ml: number) {
  return ml >= 1000 ? `${(ml / 1000).toFixed(1)}L` : `${ml}ml`;
}

export default function Home() {
  const { state, logWaterMl } = useAppStore();
  const [, setLocation] = useLocation();
  const { profile, currentPlan, streak } = state;

  const getCalendarDayIndex = () => {
    if (!currentPlan?.currentWeekStartDate) return currentPlan?.currentDayIndex || 0;
    const start = new Date(currentPlan.currentWeekStartDate);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, Math.min(diff, 6));
  };

  const currentDayIndex = getCalendarDayIndex();
  const [viewingDayIndex, setViewingDayIndex] = useState(currentDayIndex);
  const [showTrace, setShowTrace] = useState(false);

  const selectedDay = currentPlan?.days[viewingDayIndex];
  const isViewingToday = viewingDayIndex === currentDayIndex;

  const todayDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "short", day: "numeric",
  }).format(new Date()).toUpperCase();

  const dayLetters = ["M", "T", "W", "T", "F", "S", "S"];

  const allSelectedExercises = selectedDay ? [
    ...(selectedDay.warmUp || []),
    ...(selectedDay.mainLifts || []),
    ...(selectedDay.accessories || []),
    ...(selectedDay.coreFinishers || []),
    ...(selectedDay.cardio || []),
  ] : [];

  const totalMl = state.hydration.entries.reduce((s, e) => s + e.amountMl, 0);
  const waterGoal = state.hydration.dailyGoalMl;
  const waterPct = Math.min(totalMl / waterGoal, 1);
  const waterGoalReached = totalMl >= waterGoal;

  // Daily Note context — uses TODAY'S day, not the viewing day
  const todayDay = currentPlan?.days[currentDayIndex];
  const yesterdayDay = currentDayIndex > 0 ? currentPlan?.days[currentDayIndex - 1] : null;
  const noteCtx = {
    isRestDay: !!todayDay?.isRestDay,
    hasCompletedTodayWorkout: !!todayDay?.completed,
    timeOfDay: currentTimeOfDay(),
    streakDays: streak,
    missedYesterday: !!(yesterdayDay && !yesterdayDay.isRestDay && !yesterdayDay.completed),
    isNewUser: isNewUser(),
  };
  const dailyNote = getOrPickDailyNote(noteCtx);
  // Daily Note context label — no day counter; only session-state text
  const dailyNoteStatus = noteCtx.hasCompletedTodayWorkout
    ? "COMPLETE"
    : noteCtx.isRestDay
    ? "REST DAY"
    : "WORKOUT DAY";
  const statusDotColor =
    dailyNoteStatus === "COMPLETE" ? "var(--status-done)"
    : dailyNoteStatus === "REST DAY" ? "var(--status-rest)"
    : "var(--status-workout)";

  // Entrance animation only on the first app open of the day
  const [shouldAnimate] = useState(() => shouldAnimateDailyNoteToday());

  // Daily Note expanded view + read-state
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteRead, setNoteRead] = useState(() => isDailyNoteRead());
  const handleNoted = () => {
    markDailyNoteRead();
    setNoteRead(true);
    setNoteOpen(false);
  };

  // Press feedback used by avatar + tracker day buttons
  const pressFeedback = { scale: 0.98, transition: { duration: 0.1, ease: "easeOut" as const } };

  const dayNamesFull = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const streakSubtext = streak === 0
    ? "Start your streak today"
    : streak < 3
    ? "You're building momentum"
    : streak < 7
    ? "Consistency is growing"
    : "You're unstoppable";

  return (
    <div className="animate-in fade-in duration-500 pb-28 bg-neutral-50 min-h-screen">

      {/* ── Section 1: Top Bar (date + greeting + avatar) ──────── */}
      <div className="px-4 pt-6 pb-5">
        <div className="flex items-center justify-between">
          <div>
            <div
              className="font-medium uppercase mb-1"
              style={{ fontSize: "11px", letterSpacing: "0.6px", color: "var(--top-bar-date)" }}
            >
              {todayDate}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <h1
                className="leading-tight"
                style={{
                  fontFamily: '"Fraunces", Georgia, "Times New Roman", serif',
                  fontSize: "26px",
                  fontWeight: 500,
                  color: "var(--top-bar-greeting)",
                }}
              >
                Hi, {profile.name || "friend"}
              </h1>
              <img
                src={flowerSakura}
                alt=""
                aria-hidden="true"
                style={{
                  width: 28,
                  height: 28,
                  objectFit: "contain",
                  flexShrink: 0,
                }}
              />
            </div>
          </div>

          <motion.button
            onClick={() => setLocation("/settings")}
            aria-label="Open settings"
            whileTap={pressFeedback}
            className="rounded-full flex items-center justify-center shrink-0"
            style={{
              width: 44,
              height: 44,
              backgroundColor: "var(--avatar-bg)",
              border: "0.5px solid var(--avatar-ring)",
            }}
          >
            <div
              className="rounded-full flex items-center justify-center overflow-hidden"
              style={{ width: 38, height: 38, backgroundColor: "var(--avatar-inner)" }}
            >
              {profile.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt=""
                  style={{
                    width: 38,
                    height: 38,
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
              ) : (
                <span
                  style={{
                    fontFamily: '"Fraunces", Georgia, "Times New Roman", serif',
                    fontSize: 16,
                    fontWeight: 500,
                    color: "#D4537E",
                    letterSpacing: "0.5px",
                    lineHeight: 1,
                  }}
                >
                  {getInitials(profile.name)}
                </span>
              )}
            </div>
          </motion.button>
        </div>
      </div>

      {/* ── Section 2: Daily Note card ─────────────────────────── */}
      <div className="px-4 pb-4">
        <motion.button
          aria-label={`Today's note from ${MASCOT_NAME}, tap to read`}
          initial={shouldAnimate ? { opacity: 0, scale: 0.96 } : false}
          animate={shouldAnimate ? { opacity: 1, scale: 1 } : false}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          whileTap={{ scale: 0.98, transition: { duration: 0.1, ease: "easeOut" } }}
          onClick={() => setNoteOpen(true)}
          className="relative w-full text-left rounded-[22px] overflow-hidden"
          style={{
            background: "linear-gradient(180deg, var(--note-card-bg-top) 0%, var(--note-card-bg-bottom) 100%)",
            border: "0.5px solid var(--note-card-border)",
            boxShadow: "var(--note-card-shadow)",
            padding: "1.25rem 1rem",
          }}
        >
          {/* Top-right context label with status dot */}
          <div
            className="absolute uppercase flex items-center"
            style={{
              top: "14px",
              right: "16px",
              fontSize: "10px",
              letterSpacing: "0.7px",
              color: "var(--note-context-label)",
              fontWeight: 500,
              gap: "5px",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                backgroundColor: statusDotColor,
                display: "inline-block",
              }}
            />
            {dailyNoteStatus}
          </div>

          {/* Main content row */}
          <div className="flex items-start" style={{ gap: "14px" }}>

            {/* LEFT — mascot container */}
            <div
              className="relative shrink-0 flex items-center justify-center rounded-full"
              style={{
                width: "72px",
                height: "72px",
                background: "radial-gradient(circle at center, var(--note-mascot-outer) 0%, var(--note-card-bg-top) 85%)",
              }}
            >
              <div
                className="rounded-full flex items-center justify-center"
                style={{ width: "62px", height: "62px", backgroundColor: "var(--note-mascot-inner)" }}
              >
                <img
                  src={mochiHero}
                  alt={MASCOT_NAME}
                  style={{
                    width: "53px",
                    height: "53px",
                    objectFit: "contain",
                    imageRendering: "-webkit-optimize-contrast" as const,
                  }}
                />
              </div>

              {/* Sparkles — twinkle independently */}
              <motion.div
                aria-hidden="true"
                className="absolute"
                style={{ top: "-2px", right: "2px", lineHeight: 0 }}
                animate={{ opacity: [0.7, 1, 0.7], scale: [0.95, 1.05, 0.95] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <SparkleStar size={14} color="var(--sparkle-large)" />
              </motion.div>
              <motion.div
                aria-hidden="true"
                className="absolute"
                style={{ bottom: "4px", right: "-2px", lineHeight: 0 }}
                animate={{ opacity: [0.7, 1, 0.7], scale: [0.95, 1.05, 0.95] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: -1.5 }}
              >
                <SparkleStar size={8} color="var(--sparkle-small)" opacity={0.8} />
              </motion.div>
            </div>

            {/* RIGHT — message block */}
            <div className="flex-1 min-w-0" style={{ paddingTop: "2px" }}>
              <div
                className="uppercase"
                style={{
                  fontSize: "10px",
                  letterSpacing: "0.9px",
                  color: "var(--note-from-label)",
                  fontWeight: 500,
                  marginBottom: "6px",
                }}
              >
                A NOTE FROM {MASCOT_NAME.toUpperCase()}
              </div>
              <p
                style={{
                  fontFamily: '"Fraunces", Georgia, "Times New Roman", serif',
                  fontWeight: 400,
                  fontSize: "17px",
                  lineHeight: 1.35,
                  color: "var(--note-main-text)",
                  marginBottom: "8px",
                }}
              >
                {dailyNote.main}
              </p>
              <p
                style={{
                  fontSize: "13px",
                  color: "var(--note-sub-text)",
                  lineHeight: 1.5,
                  fontStyle: "italic",
                }}
              >
                {dailyNote.sub}
              </p>
            </div>
          </div>

          {/* Bottom footer row */}
          <div
            className="flex items-center justify-between"
            style={{
              borderTop: "0.5px solid var(--note-divider)",
              paddingTop: "12px",
              marginTop: "14px",
            }}
          >
            {/* Dots — archive hint (first dot fades after today's note is read) */}
            <div className="flex items-center" style={{ gap: "4px" }}>
              <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: noteRead ? "var(--note-dot-recent)" : "var(--note-dot-active)" }} />
              <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: "var(--note-dot-recent)" }} />
              <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: "var(--note-dot-old)" }} />
              <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: "var(--note-dot-old)" }} />
            </div>

            <span style={{ fontSize: "12px", color: "var(--note-tap-text)", fontWeight: 500 }}>
              {noteRead ? "Read ✓" : "Tap to read →"}
            </span>
          </div>
        </motion.button>
      </div>

      {/* ── Section 3: Weekly tracker ──────────────────────────── */}
      <div className="px-4">
        <div
          className="bg-white rounded-[22px] shadow-sm border border-border/40"
          style={{ padding: "12px 12px 14px" }}
        >
          {/* Header row — tappable "THIS WEEK ›" + progress text */}
          <div
            className="flex items-center justify-between"
            style={{ marginBottom: "12px", padding: "0 4px" }}
          >
            <motion.button
              type="button"
              whileTap={pressFeedback}
              onClick={() => console.log("Open calendar view")}
              aria-label="Open calendar view"
              className="flex items-center"
              style={{
                gap: "4px",
                color: "#6B6660",
                fontSize: "11px",
                letterSpacing: "0.6px",
                fontWeight: 600,
                textTransform: "uppercase",
                background: "transparent",
              }}
            >
              THIS WEEK
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 2 L7 5 L3.5 8"
                  stroke="#6B6660"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.button>

            {(() => {
              const weekData = (currentPlan?.days ?? []).map((d, idx) => {
                const isToday = idx === currentDayIndex;
                const isPast = idx < currentDayIndex;
                if (isToday)
                  return d.completed ? "completed" : "today";
                if (isPast && d.completed) return "completed";
                if (isPast && d.isRestDay) return "completed";
                if (isPast) return "missed";
                return "upcoming";
              });
              const completedCount = weekData.filter((s) => s === "completed").length;
              const progressText =
                completedCount === 0
                  ? "Just getting started"
                  : completedCount === 7
                  ? "Week complete ✓"
                  : `${completedCount} of 7 days`;
              return (
                <span style={{ fontSize: "11px", color: "#A8A8A0", fontWeight: 500 }}>
                  {progressText}
                </span>
              );
            })()}
          </div>

          {/* Day circles row */}
          <div className="flex justify-between items-start" style={{ gap: "2px" }}>
            {(currentPlan?.days ?? []).map((d, idx) => {
              const isToday = idx === currentDayIndex;
              const isPast = idx < currentDayIndex;
              const status: "today" | "completed" | "upcoming" | "missed" = isToday
                ? d.completed
                  ? "completed"
                  : "today"
                : isPast && d.completed
                ? "completed"
                : isPast && d.isRestDay
                ? "completed"
                : isPast
                ? "missed"
                : "upcoming";
              const sessionType: "workout" | "rest" = d.isRestDay ? "rest" : "workout";
              const dayLetter = dayLetters[idx] ?? "·";
              const dayName = dayNamesFull[idx] ?? `Day ${idx + 1}`;
              const ariaLabel =
                status === "today"
                  ? `Today, ${dayName}`
                  : status === "completed"
                  ? `${dayName}, completed`
                  : status === "missed"
                  ? `${dayName}, missed`
                  : sessionType === "rest"
                  ? `${dayName}, rest day, upcoming`
                  : `${dayName}, upcoming`;

              const letterColor =
                status === "today"
                  ? "#D4537E"
                  : status === "completed"
                  ? "#A8A8A0"
                  : "#C8C4BB";
              const letterWeight = status === "today" ? 600 : 500;

              // Circle inner (varies by state)
              let circle: React.ReactNode;
              if (status === "today") {
                circle = (
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{
                      width: 32,
                      height: 32,
                      backgroundColor: "#FFFFFF",
                      border: "1.5px solid #D4537E",
                    }}
                  >
                    {/* Workout = filled dot, Rest = hollow dot */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: sessionType === "workout" ? "#D4537E" : "transparent",
                        border: sessionType === "rest" ? "1.5px solid #D4537E" : "none",
                      }}
                    />
                  </div>
                );
              } else if (status === "completed") {
                circle = (
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{ width: 30, height: 30, backgroundColor: "#E8F4EC" }}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path
                        d="M2.5 6 L5 8.5 L9.5 3.5"
                        stroke="#4A9B6B"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </svg>
                  </div>
                );
              } else if (status === "upcoming") {
                circle = (
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{ width: 30, height: 30, backgroundColor: "#FAF8F4" }}
                  >
                    {/* Workout = filled dot, Rest = hollow dot — quiet warm grey */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: sessionType === "workout" ? "#C8C4BB" : "transparent",
                        border: sessionType === "rest" ? "1.5px solid #C8C4BB" : "none",
                      }}
                    />
                  </div>
                );
              } else {
                // missed — gentle, no red, no X
                circle = (
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "#FAF8F4",
                      border: "0.5px dashed rgba(0, 0, 0, 0.15)",
                    }}
                  >
                    <span style={{ fontSize: 12, color: "#C8C4BB", lineHeight: 1 }}>–</span>
                  </div>
                );
              }

              const handleTap = () => {
                triggerLightHaptic();
                // TEMP: alerts for visible tap testing — revert to console.log + real views later
                const iconLabel = sessionType === "rest" ? "🌙 moon" : "W";
                if (status === "today") {
                  alert(`TODAY · ${dayName} · ${sessionType.toUpperCase()} (${iconLabel})`);
                  return;
                }
                if (status === "completed")
                  alert(`COMPLETED · ${dayName} · ${sessionType.toUpperCase()} (${iconLabel})`);
                else if (status === "upcoming")
                  alert(`UPCOMING · ${dayName} · ${sessionType.toUpperCase()} (${iconLabel})`);
                else
                  alert(`MISSED · ${dayName} · ${sessionType.toUpperCase()} (${iconLabel})`);
              };

              return (
                <motion.button
                  key={d.id}
                  type="button"
                  aria-label={ariaLabel}
                  whileTap={{ scale: 0.95, transition: { duration: 0.12, ease: "easeOut" } }}
                  onClick={handleTap}
                  className="flex flex-col items-center shrink-0 relative"
                  style={{ gap: "5px", padding: "0 2px", background: "transparent" }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: letterWeight,
                      color: letterColor,
                      lineHeight: 1,
                    }}
                  >
                    {dayLetter}
                  </span>
                  <div className="relative">
                    {circle}
                    {status === "today" && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          left: "50%",
                          transform: "translateX(-50%)",
                          top: "calc(100% + 7px)",
                          width: 4,
                          height: 4,
                          borderRadius: "50%",
                          backgroundColor: "#D4537E",
                        }}
                      />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Section 4: Today's Focus Hero ──────────────────────── */}
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <h2 className="text-[17px] font-display font-bold text-foreground">
            {isViewingToday ? "Today's Focus" : `Day ${viewingDayIndex + 1} Preview`}
          </h2>
        </div>

        <div className="rounded-[30px] p-[5px] border border-border/60 shadow-soft bg-white hover:border-primary/30 transition-colors">
          <div className={`rounded-[26px] p-6 relative overflow-hidden ${selectedDay?.isRestDay ? "bg-blue-50/60" : "bg-primary/[0.06]"}`}>
            <div className={`absolute -right-10 -bottom-10 w-44 h-44 rounded-full blur-3xl pointer-events-none ${selectedDay?.isRestDay ? "bg-blue-200/40" : "bg-primary/15"}`} />

            <div className="relative z-10">
              <div className={`text-[10px] font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5 ${selectedDay?.isRestDay ? "text-blue-500" : "text-primary-foreground"}`}>
                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${selectedDay?.isRestDay ? "bg-blue-400" : "bg-primary-foreground"}`} />
                {selectedDay?.planType || "Workout"}
              </div>

              <h3 className="text-[22px] font-display font-bold leading-snug pr-24 mb-2">
                {selectedDay?.title || "Rest Day"}
              </h3>

              <div className="flex items-center gap-3 text-sm font-medium text-foreground/60 mb-6">
                <span className="flex items-center gap-1">
                  <Clock size={14} /> {selectedDay?.estimatedTime}
                </span>
                {!selectedDay?.isRestDay && allSelectedExercises.length > 0 && (
                  <>
                    <span className="opacity-40">•</span>
                    <span>{allSelectedExercises.length} exercises</span>
                  </>
                )}
              </div>

              {isViewingToday ? (
                selectedDay?.isRestDay ? (
                  <Link href={`/workout/${viewingDayIndex}`}>
                    <button className="bg-white text-blue-500 border border-blue-100 w-[78%] py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all">
                      <CheckCircle2 size={18} /> Mark as Rested
                    </button>
                  </Link>
                ) : (
                  <Link href={`/workout/${viewingDayIndex}`}>
                    <button className="bg-primary text-white w-[78%] py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-md hover:scale-[1.02] active:scale-95 transition-all text-[15px]">
                      <Play size={18} fill="currentColor" /> Start Session
                    </button>
                  </Link>
                )
              ) : (
                <button
                  onClick={() => setLocation(`/workout/${viewingDayIndex}`)}
                  className="bg-white/80 backdrop-blur text-foreground border border-border/50 w-[78%] py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-sm hover:scale-[1.02] transition-all"
                >
                  View Details
                </button>
              )}
            </div>

            <div className="absolute right-1 bottom-3 w-32 h-32 pointer-events-none z-0 drop-shadow-md">
              <img
                src={selectedDay?.isRestDay ? catGreeting : catCheer}
                alt="Mascot"
                className="w-full h-full object-contain animate-float"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Section 3: Quick Stats Row ─────────────────────────── */}
      <div className="px-4 pt-4 grid grid-cols-2 gap-3">

        {/* Streak card */}
        <div className="bg-white rounded-[22px] p-4 shadow-sm border border-border/40 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
              <Flame size={15} className="text-orange-500" />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Streak</span>
          </div>
          <div className="text-[26px] font-display font-bold text-foreground leading-none">
            {streak}
            <span className="text-sm font-medium text-muted-foreground ml-1">days</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-snug">{streakSubtext}</p>
        </div>

        {/* Hydration card */}
        <Link href="/hydration">
          <div className="bg-white rounded-[22px] p-4 shadow-sm border border-border/40 flex flex-col gap-2 cursor-pointer hover:border-primary/25 transition-colors h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                  <Droplets size={15} className="text-blue-400" />
                </div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Hydration</span>
              </div>
              <ChevronRight size={13} className="text-muted-foreground/50" />
            </div>

            <div className="text-[22px] font-display font-bold text-foreground leading-none">
              {waterGoalReached
                ? <span className="text-green-500 text-lg">Goal hit 🎉</span>
                : <>{fmtMl(totalMl)}<span className="text-xs font-medium text-muted-foreground ml-1">/ {fmtMl(waterGoal)}</span></>
              }
            </div>

            <div className="relative h-1.5 bg-blue-50 rounded-full overflow-hidden">
              <motion.div
                className={`absolute inset-y-0 left-0 rounded-full ${waterGoalReached ? "bg-green-400" : "bg-gradient-to-r from-pink-300 to-rose-400"}`}
                initial={{ width: 0 }}
                animate={{ width: `${waterPct * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={e => { e.preventDefault(); e.stopPropagation(); logWaterMl(250); }}
              className="self-start flex items-center gap-1 text-[11px] font-bold text-primary-foreground bg-primary/15 hover:bg-primary/25 px-2.5 py-1 rounded-full transition-colors mt-auto"
            >
              <Plus size={10} /> 250ml
            </motion.button>
          </div>
        </Link>
      </div>

      {/* ── Section 6: Your Plan ───────────────────────────────── */}
      <div className="px-4 pt-5">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <div>
            <h2 className="text-[15px] font-display font-bold text-foreground">Your Plan</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Phase {currentPlan?.currentMesocycleIndex || 1} · Week {currentPlan?.weekInMesocycle || 1}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowTrace(true)} className="text-muted-foreground/60 hover:text-primary transition-colors">
              <Info size={14} />
            </button>
            <Link href="/settings" className="text-primary text-xs font-bold flex items-center gap-0.5">
              Edit <ChevronRight size={13} />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-[22px] p-4 shadow-sm border border-border/40 relative overflow-hidden">
          {!profile.isPremium && (
            <div className="absolute right-0 top-0 bg-orange-50 text-orange-500 text-[9px] font-bold px-2.5 py-1 rounded-bl-xl flex items-center gap-1">
              <Lock size={9} /> PRO
            </div>
          )}
          <div className="text-[15px] font-display font-bold text-foreground mb-1">
            {currentPlan?.name}
          </div>
          <div className="text-xs text-muted-foreground leading-snug mb-3">
            {currentPlan?.matchReason}
          </div>
          <div className="flex gap-2 flex-wrap">
            <span className="bg-secondary/70 text-foreground/70 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Target size={10} /> {profile.goal}
            </span>
            <span className="bg-secondary/70 text-foreground/70 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Calendar size={10} /> {profile.frequency}
            </span>
          </div>
        </div>
      </div>

      {/* Personalisation Trace Modal */}
      {showTrace && currentPlan?.personalisationTrace && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-md max-h-[85vh] overflow-y-auto shadow-xl border border-border/50">
            <div className="sticky top-0 bg-white/90 backdrop-blur-md p-5 border-b border-border/50 flex justify-between items-center z-10 rounded-t-[32px]">
              <div>
                <h3 className="font-display font-bold text-lg">Personalisation Trace</h3>
                <p className="text-xs text-muted-foreground">How this program was built</p>
              </div>
              <button
                onClick={() => setShowTrace(false)}
                className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-foreground hover:bg-neutral-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Inputs Used</h4>
                <div className="flex flex-wrap gap-2">
                  {currentPlan.personalisationTrace.inputsUsed.map((input, i) => (
                    <span key={i} className="bg-primary/10 text-primary text-[11px] font-bold px-2 py-1 rounded-md border border-primary/20">{input}</span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Computed Targets</h4>
                <div className="space-y-2 bg-secondary/30 rounded-2xl p-4 border border-border/50">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Volume Focus</span>
                    <span className="font-bold text-foreground">{currentPlan.personalisationTrace.computedTargets.volumeTarget}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Cardio Block Mins</span>
                    <span className="font-bold text-foreground">{currentPlan.personalisationTrace.computedTargets.cardioMinutes}m / wk</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Effort Target</span>
                    <span className="font-bold text-foreground text-right max-w-[60%]">{currentPlan.personalisationTrace.computedTargets.effortTarget}</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Logic Adjustments</h4>
                <ul className="space-y-3">
                  {currentPlan.personalisationTrace.adjustments.map((adj, i) => (
                    <li key={i} className="text-sm flex gap-3 text-foreground/80 leading-snug">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{adj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

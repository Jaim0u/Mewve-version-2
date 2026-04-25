// Daily Note message bank + selection logic
// Tone: warm, quiet, gentle. Never peppy or hype. No exclamation marks
// on rest day or comeback messages. "Thoughtful friend leaving a note."

export type DailyNoteMessage = {
  id: string;
  main: string;
  sub: string;
};

export type MessageCategory =
  | "REST_DAY_MORNING"
  | "REST_DAY_EVENING"
  | "WORKOUT_DAY_MORNING"
  | "WORKOUT_DAY_EVENING"
  | "POST_WORKOUT"
  | "COMEBACK_AFTER_MISS"
  | "STREAK_MILESTONE_3"
  | "STREAK_MILESTONE_7"
  | "STREAK_MILESTONE_14"
  | "STREAK_MILESTONE_30"
  | "NEW_USER_DAY_1"
  | "GENERIC_FALLBACK";

export type TimeOfDay = "morning" | "afternoon" | "evening";

export type UserContext = {
  isRestDay: boolean;
  hasCompletedTodayWorkout: boolean;
  timeOfDay: TimeOfDay;
  streakDays: number;
  missedYesterday: boolean;
  isNewUser: boolean;
  lastShownMessageIds: string[];
};

export const MESSAGE_BANK: Record<MessageCategory, DailyNoteMessage[]> = {
  REST_DAY_MORNING: [
    { id: "rest_morning_01", main: "Today is for softness. Your body is listening.", sub: "Rest is where the real work gets finished." },
    { id: "rest_morning_02", main: "Nothing to prove today. Just stillness.", sub: "Your body is healing while you sit with this." },
    { id: "rest_morning_03", main: "Today, your only task is to be gentle.", sub: "Recovery is not the pause. It's the lesson." },
    { id: "rest_morning_04", main: "A slow morning is not a wasted one.", sub: "You're allowed this kind of quiet." },
    { id: "rest_morning_05", main: "Your muscles are learning how to grow today.", sub: "Stillness is doing more than you can see." },
    { id: "rest_morning_06", main: "Today asks nothing of you. Receive that.", sub: "Rest is part of the practice, not the absence of it." },
    { id: "rest_morning_07", main: "Be soft with yourself this morning.", sub: "There is no productivity quota on a rest day." },
    { id: "rest_morning_08", main: "Let today be quiet. The work is internal.", sub: "Your body knows what it's doing without you pushing." },
    { id: "rest_morning_09", main: "Rest is not something you have to earn.", sub: "It's the soil where everything else grows." },
    { id: "rest_morning_10", main: "Today, the only goal is to feel rested.", sub: "Trust that this counts as showing up too." },
    { id: "rest_morning_11", main: "Your body deserves this morning of nothing.", sub: "It will thank you tomorrow, in small ways." },
    { id: "rest_morning_12", main: "Some progress looks like sitting still.", sub: "Today, that's all you need to do." },
  ],

  REST_DAY_EVENING: [
    { id: "rest_evening_01", main: "You let yourself rest today. That's care.", sub: "Tomorrow you'll feel why this mattered." },
    { id: "rest_evening_02", main: "An evening of quiet was the right choice.", sub: "Your body is using this time well." },
    { id: "rest_evening_03", main: "You spent today gently. That's a kind of strength.", sub: "Soft days are part of the rhythm." },
    { id: "rest_evening_04", main: "Tonight, let yourself feel the slowness.", sub: "You earned this kind of evening." },
    { id: "rest_evening_05", main: "You rested well. That counts as effort.", sub: "The body keeps a record of every kindness." },
    { id: "rest_evening_06", main: "A whole day of softness behind you.", sub: "Carry this stillness into your sleep." },
    { id: "rest_evening_07", main: "Today you let yourself be enough as is.", sub: "That might be the bravest thing this week." },
    { id: "rest_evening_08", main: "Evening, and you chose rest. Beautiful.", sub: "There is wisdom in not pushing." },
  ],

  WORKOUT_DAY_MORNING: [
    { id: "workout_morning_01", main: "One session. That's all today asks of you.", sub: "Show up gently. The rest follows." },
    { id: "workout_morning_02", main: "You don't have to be excited. Just present.", sub: "Your body will meet you wherever you are." },
    { id: "workout_morning_03", main: "Today's session is small. So is its weight on you.", sub: "One short window of effort. That's all." },
    { id: "workout_morning_04", main: "You can move slowly today and still count.", sub: "Soft effort is still effort." },
    { id: "workout_morning_05", main: "Begin without expectations of yourself.", sub: "The session will be what it needs to be." },
    { id: "workout_morning_06", main: "Lace up gently. Today is not a battle.", sub: "You're meeting your body, not fighting it." },
    { id: "workout_morning_07", main: "A workout is just a conversation with your body.", sub: "Today, listen more than you push." },
    { id: "workout_morning_08", main: "There is no version of today you have to be.", sub: "Just show up. The rest unfolds on its own." },
    { id: "workout_morning_09", main: "Your only goal today is to begin.", sub: "Beginning is the part that matters most." },
    { id: "workout_morning_10", main: "You have already decided. That's the hard part.", sub: "The session is just keeping the promise." },
    { id: "workout_morning_11", main: "Move today with curiosity, not pressure.", sub: "Your body is more capable than you think." },
    { id: "workout_morning_12", main: "A small effort today is still a win.", sub: "Consistency is built from soft mornings like this." },
  ],

  WORKOUT_DAY_EVENING: [
    { id: "workout_evening_01", main: "There is still time. A short session counts.", sub: "Even ten minutes is a kept promise." },
    { id: "workout_evening_02", main: "Evening sessions have their own quiet rhythm.", sub: "The day is winding down. You can still move." },
    { id: "workout_evening_03", main: "You don't need a perfect window to begin.", sub: "Tonight will do. Whatever you can give." },
    { id: "workout_evening_04", main: "A late session is still a session.", sub: "Showing up doesn't have a wrong time." },
    { id: "workout_evening_05", main: "You can end the day with something small.", sub: "Even five gentle minutes change tomorrow." },
    { id: "workout_evening_06", main: "Tonight, meet your body where it is.", sub: "Tired is okay. Effortful is not the goal." },
    { id: "workout_evening_07", main: "An evening movement session is a soft kindness.", sub: "You don't have to push. Just begin." },
    { id: "workout_evening_08", main: "If you have ten minutes, you have enough.", sub: "The day still counts when you choose to move." },
  ],

  POST_WORKOUT: [
    { id: "post_workout_01", main: "You chose to show up. That matters.", sub: "Small choices, stacked. This is how it builds." },
    { id: "post_workout_02", main: "Today's session is behind you. Let it settle.", sub: "Your body is already absorbing the work." },
    { id: "post_workout_03", main: "You moved. That's the whole point.", sub: "Everything else is just detail." },
    { id: "post_workout_04", main: "One more session in your story.", sub: "These are the days that quietly add up." },
    { id: "post_workout_05", main: "Done. You can let go of it now.", sub: "Rest into the evening. You earned the softness." },
    { id: "post_workout_06", main: "Today, you kept a promise to yourself.", sub: "That's how trust gets rebuilt, slowly." },
    { id: "post_workout_07", main: "Your body is grateful for the time you gave it.", sub: "Thank yourself. You showed up." },
    { id: "post_workout_08", main: "Whatever effort you brought, it was enough.", sub: "Some days are about presence, not performance." },
    { id: "post_workout_09", main: "The hardest part is over. Now, gentleness.", sub: "Hydrate, breathe, soften." },
    { id: "post_workout_10", main: "You are someone who shows up. Quietly proven.", sub: "Today added to that." },
    { id: "post_workout_11", main: "Another session lived through, not endured.", sub: "That distinction matters more than you think." },
    { id: "post_workout_12", main: "You honored the version of yourself who planned this.", sub: "She would be grateful tonight." },
  ],

  COMEBACK_AFTER_MISS: [
    { id: "comeback_01", main: "Welcome back. Nothing was lost.", sub: "The body remembers. So does the habit." },
    { id: "comeback_02", main: "You returned. That's the whole story.", sub: "Missing a day was never the failure. Coming back is the answer." },
    { id: "comeback_03", main: "There is nothing to make up for.", sub: "Today is the only day asking anything of you." },
    { id: "comeback_04", main: "A break is not a setback.", sub: "You're picking up exactly where you needed to." },
    { id: "comeback_05", main: "You came back. That counts more than perfection.", sub: "Rhythm always ebbs. You'll find it again from here." },
    { id: "comeback_06", main: "No one was keeping score but you.", sub: "And today, the score resets gently." },
    { id: "comeback_07", main: "The habit didn't leave. It just waited.", sub: "Begin again, soft and unrushed." },
    { id: "comeback_08", main: "Coming back is the bravest part of any practice.", sub: "You're already doing the harder thing." },
  ],

  STREAK_MILESTONE_3: [
    { id: "streak_3_01", main: "Three days. The shape of a habit forming.", sub: "This is when it starts to feel real." },
    { id: "streak_3_02", main: "You showed up three times in a row.", sub: "Quiet proof that you can." },
    { id: "streak_3_03", main: "A three-day streak is no accident.", sub: "You chose this, three times. Notice that." },
    { id: "streak_3_04", main: "Three is the beginning of trust.", sub: "You're building it with yourself, day by day." },
  ],

  STREAK_MILESTONE_7: [
    { id: "streak_7_01", main: "A full week of showing up for yourself.", sub: "Seven days of quiet proof." },
    { id: "streak_7_02", main: "Seven days. This is who you are now.", sub: "Habits this old start to feel like home." },
    { id: "streak_7_03", main: "A week of small choices, made consistently.", sub: "This is what change actually looks like." },
    { id: "streak_7_04", main: "You have lived seven days as someone who shows up.", sub: "That identity is settling in." },
  ],

  STREAK_MILESTONE_14: [
    { id: "streak_14_01", main: "Two weeks. The habit is becoming part of you.", sub: "You don't have to think about it as much anymore." },
    { id: "streak_14_02", main: "Fourteen days of choosing yourself.", sub: "This is what real change feels like underneath the noise." },
    { id: "streak_14_03", main: "A two-week streak is rare. You did it quietly.", sub: "Most people would already be celebrating loudly." },
    { id: "streak_14_04", main: "Two weeks in. The rhythm is yours now.", sub: "Carry it gently. It's still tender." },
  ],

  STREAK_MILESTONE_30: [
    { id: "streak_30_01", main: "Thirty days. A month of keeping the promise.", sub: "You are not the same person who started." },
    { id: "streak_30_02", main: "A full month of showing up, softly.", sub: "This is the kind of consistency people write books about." },
    { id: "streak_30_03", main: "Thirty days. The habit is no longer a habit.", sub: "It's part of who you are." },
    { id: "streak_30_04", main: "A month is a long, quiet kind of devotion.", sub: "Look at what you built without rushing." },
  ],

  NEW_USER_DAY_1: [
    { id: "new_user_01", main: "You're here. That's already the hardest part.", sub: "Let's take this slowly, together." },
  ],

  GENERIC_FALLBACK: [
    { id: "fallback_01", main: "Whatever today brings, you can meet it gently.", sub: "There is no wrong way to do this." },
    { id: "fallback_02", main: "You are exactly where you need to be.", sub: "The path makes itself as you walk it." },
    { id: "fallback_03", main: "Today is just one day. Treat it like one.", sub: "It doesn't have to carry the whole story." },
    { id: "fallback_04", main: "Small acts of self-care are still self-care.", sub: "You don't need a big day to feel proud." },
    { id: "fallback_05", main: "You are allowed to take this at your pace.", sub: "There is no race. There is only your rhythm." },
    { id: "fallback_06", main: "Some days are for moving. Some are for breathing.", sub: "Both count. Trust which one this is." },
  ],
};

// ─── Selection logic ────────────────────────────────────────────

export function selectCategory(ctx: UserContext): MessageCategory {
  if (ctx.isNewUser) return "NEW_USER_DAY_1";
  if (ctx.missedYesterday) return "COMEBACK_AFTER_MISS";
  if (ctx.streakDays === 30) return "STREAK_MILESTONE_30";
  if (ctx.streakDays === 14) return "STREAK_MILESTONE_14";
  if (ctx.streakDays === 7) return "STREAK_MILESTONE_7";
  if (ctx.streakDays === 3) return "STREAK_MILESTONE_3";
  if (ctx.hasCompletedTodayWorkout) return "POST_WORKOUT";
  if (ctx.isRestDay) {
    return ctx.timeOfDay === "evening" ? "REST_DAY_EVENING" : "REST_DAY_MORNING";
  }
  return ctx.timeOfDay === "evening" ? "WORKOUT_DAY_EVENING" : "WORKOUT_DAY_MORNING";
}

function pickFromBank(category: MessageCategory, lastShown: string[]): DailyNoteMessage {
  const bank = MESSAGE_BANK[category];
  let pool = bank.filter(m => !lastShown.includes(m.id));
  if (pool.length === 0) pool = bank;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getDailyNote(ctx: UserContext): DailyNoteMessage {
  const category = selectCategory(ctx);
  return pickFromBank(category, ctx.lastShownMessageIds);
}

// ─── Caching, dedup, and helpers ────────────────────────────────

const CACHE_PREFIX = "mewve_daily_note_";
const SHOWN_PREFIX = "mewve_shown_msgs_week_";
const CREATED_KEY = "mewve_account_created_at";

function todayKey(): string {
  const d = new Date();
  return `${CACHE_PREFIX}${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function weekKey(): string {
  const d = new Date();
  const year = d.getFullYear();
  const start = new Date(year, 0, 1);
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86400000) + 1;
  const week = Math.ceil((dayOfYear + start.getDay()) / 7);
  return `${SHOWN_PREFIX}${year}_w${week}`;
}

function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* noop */ }
}

export function getShownIdsThisWeek(): string[] {
  const raw = safeGet(weekKey());
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function addShownId(id: string): void {
  const ids = getShownIdsThisWeek();
  if (!ids.includes(id)) {
    ids.push(id);
    safeSet(weekKey(), JSON.stringify(ids));
  }
}

export function getOrCreateAccountCreatedAt(): number {
  const v = safeGet(CREATED_KEY);
  if (v) {
    const n = parseInt(v, 10);
    if (!Number.isNaN(n)) return n;
  }
  const now = Date.now();
  safeSet(CREATED_KEY, String(now));
  return now;
}

export function isNewUser(): boolean {
  return Date.now() - getOrCreateAccountCreatedAt() < 24 * 60 * 60 * 1000;
}

export function currentTimeOfDay(): TimeOfDay {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

function findMessageById(id: string): DailyNoteMessage | null {
  for (const cat of Object.keys(MESSAGE_BANK) as MessageCategory[]) {
    const found = MESSAGE_BANK[cat].find(m => m.id === id);
    if (found) return found;
  }
  return null;
}

/**
 * Returns today's note. Picks once per calendar day and caches in localStorage.
 * Subsequent calls on the same day return the cached message.
 */
export function getOrPickDailyNote(
  ctxInput: Omit<UserContext, "lastShownMessageIds">
): DailyNoteMessage {
  const cachedId = safeGet(todayKey());
  if (cachedId) {
    const found = findMessageById(cachedId);
    if (found) return found;
  }
  const ctx: UserContext = { ...ctxInput, lastShownMessageIds: getShownIdsThisWeek() };
  const msg = getDailyNote(ctx);
  safeSet(todayKey(), msg.id);
  addShownId(msg.id);
  return msg;
}

/**
 * Returns true ONCE per calendar day — the first time it's called that day.
 * Used to decide whether the Daily Note card should play its entrance animation.
 * Subsequent calls on the same day return false.
 */
export function shouldAnimateDailyNoteToday(): boolean {
  const d = new Date();
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const key = `mewve_daily_note_animated_${dateStr}`;
  if (safeGet(key)) return false;
  safeSet(key, "1");
  return true;
}

/* ─── Read-state tracking (per calendar day) ─────────────────── */
function readKeyForToday(): string {
  const d = new Date();
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `mewve_daily_note_read_${dateStr}`;
}

/** Whether the user has tapped "Noted" on today's note. */
export function isDailyNoteRead(): boolean {
  return !!safeGet(readKeyForToday());
}

/** Mark today's note as read. Idempotent. Auto-resets at midnight via the dated key. */
export function markDailyNoteRead(): void {
  safeSet(readKeyForToday(), "1");
}

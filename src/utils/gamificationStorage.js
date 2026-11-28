/**
 * Global Gamification & Progress Persistence Engine
 * - Persists Total XP, Level, Completed Games, Best Scores, Achievements & History in localStorage
 * - Enforces per-game XP caps and anti-duplicate session reward protection
 */

const STORAGE_KEY = 'laptop_anatomy_gamification_v1';

export const GAME_XP_CAPS = {
  quiz: 500,
  match: 400,
  drag: 500,
  find: 500,
  speed: 500,
  identify: 500,
};

export const GAME_ORDER = ['quiz', 'match', 'drag', 'find', 'speed', 'identify'];

export const LEVELS = [
  { level: 1, name: 'Beginner', minXp: 0, nextXp: 400 },
  { level: 2, name: 'Hardware Explorer', minXp: 400, nextXp: 900 },
  { level: 3, name: 'Component Specialist', minXp: 900, nextXp: 1500 },
  { level: 4, name: 'Hardware Expert', minXp: 1500, nextXp: 2200 },
  { level: 5, name: 'Laptop Master', minXp: 2200, nextXp: 2900 },
];

export const ACHIEVEMENTS_CATALOG = [
  {
    id: 'first-step',
    title: 'First Step',
    desc: 'Menyelesaikan permainan pertama',
    icon: 'Rocket',
  },
  {
    id: 'perfect-score',
    title: 'Perfect Score',
    desc: 'Mendapatkan akurasi 100%',
    icon: 'Star',
  },
  {
    id: 'speed-master',
    title: 'Speed Master',
    desc: 'Mencapai Combo x5 di Speed Challenge',
    icon: 'Zap',
  },
  {
    id: 'component-hunter',
    title: 'Component Hunter',
    desc: 'Menyelesaikan Find Component',
    icon: 'Crosshair',
  },
  {
    id: 'hardware-expert',
    title: 'Hardware Expert',
    desc: 'Menyelesaikan seluruh 6 permainan',
    icon: 'Crown',
  },
];

const DEFAULT_STATE = {
  totalXp: 0,
  completedGames: [],
  bestScores: {},
  bestXp: {},
  achievements: [],
  history: [],
  claimedSessionIds: [],
};

export function computeLevelInfo(totalXp = 0) {
  const xp = Math.max(0, Number(totalXp) || 0);
  let current = LEVELS[0];
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      break;
    }
  }
  const isMaxLevel = current.level === LEVELS[LEVELS.length - 1].level;
  const span = Math.max(1, current.nextXp - current.minXp);
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));

  return {
    level: current.level,
    name: current.name,
    minXp: current.minXp,
    nextXp: current.nextXp,
    isMaxLevel,
    progressPercent,
    xpToNext: isMaxLevel ? 0 : Math.max(0, current.nextXp - xp),
  };
}

export function getPlayerProgress() {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_STATE, levelInfo: computeLevelInfo(0) };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_STATE, levelInfo: computeLevelInfo(0) };
    }
    const parsed = JSON.parse(raw);
    const totalXp = Math.max(0, Number(parsed.totalXp) || 0);
    return {
      totalXp,
      completedGames: Array.isArray(parsed.completedGames) ? parsed.completedGames : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      bestXp: parsed.bestXp && typeof parsed.bestXp === 'object' ? parsed.bestXp : {},
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      claimedSessionIds: Array.isArray(parsed.claimedSessionIds) ? parsed.claimedSessionIds : [],
      levelInfo: computeLevelInfo(totalXp),
    };
  } catch (e) {
    console.error('Failed to read gamification progress:', e);
    return { ...DEFAULT_STATE, levelInfo: computeLevelInfo(0) };
  }
}

/**
 * Records a completed game session with anti-duplicate protection & capped XP.
 */
export function recordGameCompletion({
  sessionId,
  gameId,
  score = 0,
  accuracy = '100%',
  accuracyNum = null,
  correctCount = 0,
  wrongCount = 0,
  timeSpent = '00:45',
  maxCombo = 0,
}) {
  const current = getPlayerProgress();

  // Anti-duplication check: never reward the same session twice
  if (sessionId && current.claimedSessionIds.includes(sessionId)) {
    return {
      progress: current,
      xpEarnedThisRun: 0,
      xpAdded: 0,
      newlyUnlocked: [],
      alreadyClaimed: true,
    };
  }

  const parsedAcc =
    typeof accuracyNum === 'number'
      ? Math.min(100, Math.max(0, Math.round(accuracyNum)))
      : Math.min(100, Math.max(0, parseInt(String(accuracy).replace(/[^0-9]/g, ''), 10) || 0));

  const cap = GAME_XP_CAPS[gameId] || 500;
  const rawScore = Math.max(0, Math.round(Number(score) || 0));

  // Performance-based XP calculation strictly bounded by game's XP cap
  const xpEarnedThisRun = Math.min(cap, Math.max(rawScore, Math.round((parsedAcc / 100) * cap)));

  // Award XP improvement over previous best for this game (prevents infinite XP farming / duplicate rewards)
  const prevBestXp = Number(current.bestXp[gameId]) || 0;
  const xpAdded = Math.max(0, xpEarnedThisRun - prevBestXp);

  const nextTotalXp = current.totalXp + xpAdded;
  const nextCompleted = current.completedGames.includes(gameId)
    ? current.completedGames
    : [...current.completedGames, gameId];

  const nextBestScores = {
    ...current.bestScores,
    [gameId]: Math.max(Number(current.bestScores[gameId]) || 0, rawScore),
  };

  const nextBestXp = {
    ...current.bestXp,
    [gameId]: Math.max(prevBestXp, xpEarnedThisRun),
  };

  // Evaluate achievements strictly based on actual earned conditions
  const nextAchievements = new Set(current.achievements);
  const newlyUnlocked = [];

  const grant = (achId) => {
    if (!nextAchievements.has(achId)) {
      nextAchievements.add(achId);
      const found = ACHIEVEMENTS_CATALOG.find((a) => a.id === achId);
      if (found) newlyUnlocked.push(found);
    }
  };

  if (nextCompleted.length >= 1) grant('first-step');
  if (parsedAcc >= 100 && rawScore > 0) grant('perfect-score');
  if (gameId === 'speed' && maxCombo >= 5) grant('speed-master');
  if (nextCompleted.includes('find')) grant('component-hunter');
  if (nextCompleted.length >= GAME_ORDER.length) grant('hardware-expert');

  const historyEntry = {
    sessionId,
    gameId,
    score: rawScore,
    xpEarned: xpEarnedThisRun,
    xpAdded,
    accuracy: `${parsedAcc}%`,
    correctCount,
    wrongCount,
    timeSpent,
    maxCombo,
    playedAt: new Date().toISOString(),
  };

  const nextState = {
    totalXp: nextTotalXp,
    completedGames: nextCompleted,
    bestScores: nextBestScores,
    bestXp: nextBestXp,
    achievements: Array.from(nextAchievements),
    history: [historyEntry, ...current.history].slice(0, 15),
    claimedSessionIds: sessionId
      ? [sessionId, ...current.claimedSessionIds].slice(0, 50)
      : current.claimedSessionIds,
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {
      console.error('Failed to persist gamification progress:', e);
    }
  }

  return {
    progress: {
      ...nextState,
      levelInfo: computeLevelInfo(nextTotalXp),
    },
    xpEarnedThisRun,
    xpAdded,
    newlyUnlocked,
    alreadyClaimed: false,
  };
}

export function getNextGameId(currentGameId) {
  const idx = GAME_ORDER.indexOf(currentGameId);
  if (idx === -1) return GAME_ORDER[0];
  return GAME_ORDER[(idx + 1) % GAME_ORDER.length];
}

import React, { useState, useEffect, useRef } from 'react';
import ChallengeLabHub, { CHALLENGES_LIST } from '../challenge/ChallengeLabHub';
import GameBriefingView from '../challenge/GameBriefingView';
import GameShell from '../challenge/GameShell';
import MissionCompleteModal from '../challenge/MissionCompleteModal';
import QuickQuizGame from '../challenge/QuickQuizGame';
import MatchItGame from '../challenge/MatchItGame';
import DragPlaceGame from '../challenge/DragPlaceGame';
import FindComponentGame from '../challenge/FindComponentGame';
import SpeedChallengeGame from '../challenge/SpeedChallengeGame';
import HardwareIdentificationGame from '../challenge/HardwareIdentificationGame';
import {
  getNextGameId,
  getPlayerProgress,
  recordGameCompletion,
} from '../../utils/gamificationStorage';

function formatElapsed(seconds) {
  const s = Math.max(1, Math.floor(seconds));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * ChallengeLab — Challenge Arena Controller
 * Flow: Challenge Arena (Hub) -> Mandatory Game Briefing -> Gameplay -> Reward Result Screen
 * Persists XP, Level, Completed Games, Best Scores, and Achievements via gamificationStorage.
 */
export default function ChallengeLab({ initialTab = 'hub' }) {
  const [activeGame, setActiveGame] = useState(() => initialTab || 'hub');
  const [gameMode, setGameMode] = useState('briefing'); // 'briefing' | 'playing'
  const [progress, setProgress] = useState(() => getPlayerProgress());

  const [sessionScore, setSessionScore] = useState(0);
  const [scoreDelta, setScoreDelta] = useState(0);
  const [completionState, setCompletionState] = useState(null);
  const [gameKey, setGameKey] = useState(0);
  const [curTactileStep, setCurTactileStep] = useState(1);

  const sessionIdRef = useRef('');
  const gameStartTimeRef = useRef(Date.now());

  useEffect(() => {
    if (initialTab) {
      setActiveGame(initialTab);
      setGameMode('briefing');
      setCompletionState(null);
    }
  }, [initialTab]);

  useEffect(() => {
    setCurTactileStep(1);
    setSessionScore(0);
    setScoreDelta(0);
  }, [activeGame, gameKey]);

  const startNewSession = (targetGameId = activeGame) => {
    sessionIdRef.current = `${targetGameId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    gameStartTimeRef.current = Date.now();
    setCompletionState(null);
    setSessionScore(0);
    setScoreDelta(0);
    setCurTactileStep(1);
    setGameMode('playing');
    setGameKey((k) => k + 1);
  };

  const handleScoreAdd = (points) => {
    setScoreDelta(points);
    setSessionScore((prev) => Math.max(0, prev + points));
  };

  const handleGameComplete = (results = {}) => {
    const elapsedSec = (Date.now() - gameStartTimeRef.current) / 1000;
    const finalScore = typeof results.score === 'number' ? results.score : sessionScore;
    const finalTime = results.timeSpent || formatElapsed(elapsedSec);

    const record = recordGameCompletion({
      sessionId: sessionIdRef.current,
      gameId: activeGame,
      score: finalScore,
      accuracy: results.accuracy || '100%',
      accuracyNum: typeof results.accuracyNum === 'number' ? results.accuracyNum : null,
      correctCount: results.correctCount ?? null,
      wrongCount: results.wrongCount ?? null,
      timeSpent: finalTime,
      maxCombo: results.maxCombo || results.bestCombo || 0,
    });

    setProgress(record.progress);

    // QuickQuizGame has its own rich summary screen, while still persisting XP/level/achievements above;
    // all other games display the unified Reward Result Modal.
    if (activeGame !== 'quiz') {
      setCompletionState({
        score: finalScore,
        accuracy: results.accuracy || '100%',
        correctCount: results.correctCount ?? null,
        wrongCount: results.wrongCount ?? null,
        timeSpent: finalTime,
        maxCombo: results.maxCombo || results.bestCombo || 0,
        xpEarned: record.xpEarnedThisRun,
        xpAdded: record.xpAdded,
        newlyUnlocked: record.newlyUnlocked,
        levelInfo: record.progress.levelInfo,
        totalXp: record.progress.totalXp,
      });
    }
  };

  const handlePlayAgain = () => {
    startNewSession(activeGame);
  };

  const handleBackToHub = () => {
    setCompletionState(null);
    setGameMode('briefing');
    setActiveGame('hub');
    setProgress(getPlayerProgress());
  };

  const handleNextChallenge = () => {
    const nextId = getNextGameId(activeGame);
    setCompletionState(null);
    setActiveGame(nextId);
    setGameMode('briefing');
  };

  const gameConfigs = {
    match: {
      title: 'Match It',
      hintText: 'Cocokkan model 3D komponen di kolom kiri dengan fungsinya di kolom kanan.',
      totalSteps: 4,
    },
    drag: {
      title: 'Drag & Place',
      hintText: 'Tarik atau klik CPU, RAM, dan SSD lalu letakkan pada soket motherboard yang sesuai.',
      totalSteps: 3,
    },
    find: {
      title: 'Find Component',
      hintText: 'Putar motherboard 3D dan klik pin komponen yang diminta pada misi di atas.',
      totalSteps: 5,
    },
    speed: {
      title: 'Speed Challenge',
      hintText: 'Amati model 3D yang berputar lalu pilih nama komponen yang tepat secepat mungkin.',
      totalSteps: 8,
    },
    identify: {
      title: 'Hardware Identification',
      hintText: 'Baca spesifikasi utama dan lihat bentuk 3D untuk menentukan nama komponen yang benar.',
      totalSteps: 5,
    },
  };

  const curConfig = gameConfigs[activeGame] || gameConfigs.match;
  const nextGameMeta = CHALLENGES_LIST.find((c) => c.id === getNextGameId(activeGame));

  return (
    <div className="w-full min-h-[calc(100dvh-3.75rem)] flex flex-col bg-transparent text-[#0F172A] select-none relative">
      {/* 1. CHALLENGE ARENA (HUB) */}
      {activeGame === 'hub' && (
        <ChallengeLabHub
          progress={progress}
          onSelectGame={(gameId) => {
            setActiveGame(gameId);
            setGameMode('briefing');
            setCompletionState(null);
          }}
        />
      )}

      {/* 2. MANDATORY GAME BRIEFING BEFORE EVERY GAME */}
      {activeGame !== 'hub' && gameMode === 'briefing' && (
        <div className="w-full flex-1 flex flex-col justify-center animate-in fade-in duration-200">
          <GameBriefingView
            gameId={activeGame}
            onStartGame={() => startNewSession(activeGame)}
            onBackToHub={handleBackToHub}
          />
        </div>
      )}

      {/* 3. QUICK QUIZ */}
      {activeGame === 'quiz' && gameMode === 'playing' && (
        <div className="w-full max-w-5xl mx-auto py-5 px-4 sm:px-6 flex-1 flex flex-col justify-center animate-in fade-in duration-200">
          <QuickQuizGame
            key={gameKey}
            autoStart={true}
            onScoreChange={handleScoreAdd}
            onComplete={handleGameComplete}
            onBackToHub={handleBackToHub}
          />
        </div>
      )}

      {/* 4. DRAG & PLACE 3D WORKBENCH */}
      {activeGame === 'drag' && gameMode === 'playing' && (
        <div className="relative w-full h-[calc(100dvh-3.75rem)] max-h-[calc(100dvh-3.75rem)] overflow-hidden select-none bg-slate-100 animate-in fade-in duration-200">
          <DragPlaceGame
            key={gameKey}
            onScoreChange={handleScoreAdd}
            onComplete={handleGameComplete}
            onBackToBriefing={() => setGameMode('briefing')}
            sessionScore={sessionScore}
          />
        </div>
      )}

      {/* 5. MATCH IT, FIND COMPONENT, SPEED CHALLENGE, HARDWARE IDENTIFICATION */}
      {activeGame !== 'hub' && activeGame !== 'quiz' && activeGame !== 'drag' && gameMode === 'playing' && (
        <div className="w-full max-w-5xl mx-auto py-5 px-4 sm:px-6 flex-1 flex flex-col justify-center animate-in fade-in duration-200">
          <GameShell
            title={curConfig.title}
            score={sessionScore}
            scoreDelta={scoreDelta}
            currentStep={curTactileStep}
            totalSteps={curConfig.totalSteps}
            hintText={curConfig.hintText}
            onBackToHub={handleBackToHub}
          >
            {activeGame === 'match' && (
              <MatchItGame
                key={gameKey}
                onScoreChange={handleScoreAdd}
                onComplete={handleGameComplete}
              />
            )}

            {activeGame === 'find' && (
              <FindComponentGame
                key={gameKey}
                onScoreChange={handleScoreAdd}
                onComplete={handleGameComplete}
                onStepChange={(step) => setCurTactileStep(step)}
              />
            )}

            {activeGame === 'speed' && (
              <SpeedChallengeGame
                key={gameKey}
                onScoreChange={handleScoreAdd}
                onComplete={handleGameComplete}
              />
            )}

            {activeGame === 'identify' && (
              <HardwareIdentificationGame
                key={gameKey}
                onScoreChange={handleScoreAdd}
                onComplete={handleGameComplete}
                onStepChange={(step) => setCurTactileStep(step)}
              />
            )}
          </GameShell>
        </div>
      )}

      {/* 6. REWARD RESULT SCREEN MODAL */}
      {completionState && activeGame !== 'quiz' && (
        <MissionCompleteModal
          title={`${curConfig.title} Selesai!`}
          score={completionState.score}
          xpEarned={completionState.xpEarned}
          xpAdded={completionState.xpAdded}
          accuracy={completionState.accuracy}
          correctCount={completionState.correctCount}
          wrongCount={completionState.wrongCount}
          timeSpent={completionState.timeSpent}
          maxCombo={completionState.maxCombo}
          newlyUnlocked={completionState.newlyUnlocked}
          levelInfo={completionState.levelInfo}
          totalXp={completionState.totalXp}
          nextGameTitle={nextGameMeta?.title || 'Challenge Berikutnya'}
          onPlayAgain={handlePlayAgain}
          onBackToHub={handleBackToHub}
          onNextChallenge={handleNextChallenge}
        />
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { Word, WORD_LIST } from "../data";
import { playCorrectSound, playIncorrectSound, playTugWinSound } from "../utils/sound";
import { ArrowLeft, RefreshCw, Star, Trophy, Volume2, Sparkles, Check, Delete, Award, Heart } from "lucide-react";
import MarioCharacterSprite from "./MarioCharacterSprite";

interface MarioRunParkourProps {
  onBack: () => void;
}

type GameState = "setup" | "playing" | "hugging";

export default function MarioRunParkour({ onBack }: MarioRunParkourProps) {
  const [gameState, setGameState] = useState<GameState>("setup");
  const [selectedChapter, setSelectedChapter] = useState<string>("All");
  
  // Gameplay words state
  const [gameWords, setGameWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  
  // User input represents sequence of selected scrambled letter objects
  const [userInputSequence, setUserInputSequence] = useState<{ char: string; scrambledId: number }[]>([]);
  
  // Game running states
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [runSeconds, setRunSeconds] = useState<number>(0);
  const [marioProgress, setMarioProgress] = useState<number>(0); // Current progress 0 - 100
  const [coinCount, setCoinCount] = useState<number>(0);
  const [isWrongAnswer, setIsWrongAnswer] = useState<boolean>(false);
  
  // Scrambled letters as structured objects where each item can be marked used/hidden
  const [scrambledLetters, setScrambledLetters] = useState<{ id: number; char: string; used: boolean }[]>([]);

  // Jumping state
  const [isJumping, setIsJumping] = useState<boolean>(false);
  const [jumpText, setJumpText] = useState<string>("");
  
  // Hearts floating list for the final hugging state
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; left: number; delay: number; scale: number }[]>([]);

  // Unique chapters
  const chapters = ["All", "Part 1 (01-15)", "Part 2 (16-30)", "Part 3 (31-45)"];

  // Shuffle array Helper
  const shuffleArray = <T,>(arr: T[]): T[] => {
    return [...arr].sort(() => Math.random() - 0.5);
  };

  // Obstacles placed along the 100% path timeline (e.g. at 15%, 35%, 55%, 75%, 95%)
  const OBSTACLES = [
    { progress: 15, emoji: "🍄", name: "栗寶寶 Goomba" },
    { progress: 35, emoji: "🐢", name: "綠龜殼 Shell" },
    { progress: 55, emoji: "🍌", name: "香蕉皮 Banana" },
    { progress: 75, emoji: "🪴", name: "食人花 Plant" },
    { progress: 92, emoji: "🧱", name: "綠水管 Pipe" }
  ];

  // Start game handler
  const handleStartGame = () => {
    // Filter words
    const filtered = selectedChapter === "All" 
      ? WORD_LIST 
      : WORD_LIST.filter(w => w.chapter === selectedChapter);
    
    // Pick 6 random words
    const shuffled = shuffleArray(filtered);
    const selected = shuffled.slice(0, 6);
    
    // If we have fewer than 6 words, duplicate or fill from others
    while (selected.length < 6 && WORD_LIST.length > 0) {
      const extra = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
      if (!selected.some(w => w.id === extra.id)) {
        selected.push(extra);
      }
    }

    setGameWords(selected);
    setCurrentIndex(0);
    setUserInputSequence([]);
    setIsRunning(false);
    setRunSeconds(0);
    setMarioProgress(0);
    setCoinCount(0);
    setIsWrongAnswer(false);
    
    // Prepare first word scrambled letter pool
    if (selected.length > 0) {
      prepareScrambledLetters(selected[0].english);
    }
    
    setGameState("playing");
  };

  // Prepares scrambled on-screen letter buttons
  const prepareScrambledLetters = (wordStr: string) => {
    const letters = wordStr.toLowerCase().replace(/\s/g, "").split("");
    
    // No decoy letters as requested! Only scramble the original letters of the word.
    const blended = [...letters];
    const shuffledList = shuffleArray(blended).map((char, index) => ({
      id: index,
      char,
      used: false
    }));
    
    setScrambledLetters(shuffledList);
    setUserInputSequence([]);
  };

  const currentWord = gameWords[currentIndex];

  // Trigger jumping mechanism
  const triggerJump = () => {
    if (isJumping) return;
    setIsJumping(true);
    
    const jumpWords = ["HUP! 🦘", "YIPPEE! ⭐", "BOING! 🌟", "JUMP! 💨"];
    setJumpText(jumpWords[Math.floor(Math.random() * jumpWords.length)]);

    // Jump audio tone simulation using Web Audio API if browser supports
    try {
      if (typeof window !== "undefined") {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "sine";
          // Quick swept frequency sweep up representing NES jump!
          osc.frequency.setValueAtTime(150, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.15);
          
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        }
      }
    } catch (e) {
      // Ignore audio blockers
    }

    setTimeout(() => {
      setIsJumping(false);
      setJumpText("");
    }, 600); // Jump duration
  };

  // Track key strikes (physical keyboards) and Space to jump
  useEffect(() => {
    if (gameState !== "playing") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        triggerJump();
        return;
      }

      if (isRunning) return;

      const key = e.key.toLowerCase();
      // Alpha characters
      if (/^[a-z]$/.test(key)) {
        handleLetterInput(key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      } else if (e.key === "Enter") {
        handleSubmitAnswer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [userInputSequence, currentWord, gameState, isRunning, scrambledLetters, isJumping]);

  // Setup hearts loop for hugging scene
  useEffect(() => {
    if (gameState === "hugging") {
      const hearts = Array.from({ length: 25 }).map((_, i) => ({
        id: i,
        left: Math.random() * 80 + 10, // 10% to 90% wide
        delay: Math.random() * 4, // 0 to 4s stagger
        scale: Math.random() * 0.6 + 0.6 // sizing
      }));
      setFloatingHearts(hearts);
    }
  }, [gameState]);

  // Timer loop for Mario's 3-second jog
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRunning && runSeconds > 0) {
      timer = setInterval(() => {
        setRunSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            // After running finishes, advance to next question
            goToNextChallenge();
            return 0;
          }
          return prev - 1;
        });

        // Gradually increment visual position progress bar smoothly
        const totalCount = gameWords.length || 6;
        const stepSize = 100 / totalCount;
        const portion = stepSize / 3; // add 1/3 of the level progress step every second
        setMarioProgress((prog) => Math.min((currentIndex + 1) * stepSize, prog + portion));
        
        // Accumulate running bonus coins!
        setCoinCount(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, runSeconds, currentIndex, gameWords]);

  const handleLetterInput = (char: string, scrambledId?: number) => {
    if (isRunning) return;
    
    const targetClean = currentWord.english.toLowerCase().replace(/\s/g, "");
    if (userInputSequence.length >= targetClean.length) return; // Full

    let assignedId = scrambledId;
    if (assignedId === undefined) {
      // Find the first unused letter matching character in available scrambledLetters list
      const matched = scrambledLetters.find(item => item.char === char && !item.used);
      if (matched) {
        assignedId = matched.id;
      }
    }

    if (assignedId !== undefined) {
      // Make selection disappear from scrambled pool
      setScrambledLetters(prev => prev.map(item => item.id === assignedId ? { ...item, used: true } : item));
      setUserInputSequence(prev => [...prev, { char, scrambledId: assignedId! }]);
    }
    setIsWrongAnswer(false);
  };

  // Click on a slot character returns it to the pool
  const handleRemoveAtIndex = (sequenceIndex: number) => {
    if (isRunning || sequenceIndex < 0 || sequenceIndex >= userInputSequence.length) return;
    
    const targetItem = userInputSequence[sequenceIndex];
    
    // restore to scramble pool
    setScrambledLetters(prev => prev.map(item => item.id === targetItem.scrambledId ? { ...item, used: false } : item));
    
    // update current inputs sequence
    setUserInputSequence(prev => prev.filter((_, idx) => idx !== sequenceIndex));
    setIsWrongAnswer(false);
  };

  const handleBackspace = () => {
    if (isRunning || userInputSequence.length === 0) return;
    handleRemoveAtIndex(userInputSequence.length - 1);
  };

  const handleClear = () => {
    if (isRunning) return;
    setUserInputSequence([]);
    setScrambledLetters(prev => prev.map(item => ({ ...item, used: false })));
    setIsWrongAnswer(false);
  };

  const handleSubmitAnswer = () => {
    if (isRunning || !currentWord) return;

    const spelled = userInputSequence.map(item => item.char).join("");
    const target = currentWord.english.toLowerCase().replace(/\s/g, "");

    if (spelled === target) {
      // SUCCESS!
      playCorrectSound();
      setCoinCount((prev) => prev + 10); // 10 gold coins award
      
      // Calculate start of run & trigger 3s sprint
      setIsRunning(true);
      setRunSeconds(3);
      setIsWrongAnswer(false);
    } else {
      // WRONG
      playIncorrectSound();
      setIsWrongAnswer(true);
      
      // Small screen vibration effect hint
      setTimeout(() => {
        setIsWrongAnswer(false);
      }, 500);
    }
  };

  const goToNextChallenge = () => {
    const totalCount = gameWords.length || 6;
    const stepSize = 100 / totalCount;
    // Snap progress to the index milestone
    const targetProgress = (currentIndex + 1) * stepSize;
    setMarioProgress(targetProgress);

    if (currentIndex + 1 >= totalCount) {
      // Reached 100% and Peach!
      playTugWinSound();
      setGameState("hugging");
    } else {
      // Next Word!
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setIsWrongAnswer(false);
      if (gameWords[nextIdx]) {
        prepareScrambledLetters(gameWords[nextIdx].english);
      }
    }
  };

  const handleSkipWord = () => {
    if (isRunning) return;
    // Cheat or skipped advances progress instantly but doesn't run and awards 0 coins
    const prevIndex = currentIndex;
    const totalCount = gameWords.length || 6;
    const stepSize = 100 / totalCount;
    const targetProgress = (prevIndex + 1) * stepSize;
    setMarioProgress(targetProgress);

    if (prevIndex + 1 >= totalCount) {
      setGameState("hugging");
    } else {
      setCurrentIndex(prevIndex + 1);
      setIsWrongAnswer(false);
      if (gameWords[prevIndex + 1]) {
        prepareScrambledLetters(gameWords[prevIndex + 1].english);
      }
    }
  };

  // Helper to render placeholder slots beautifully (with undo support)
  const renderSlots = () => {
    if (!currentWord) return null;
    
    let letterCounter = 0;

    return (
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 my-6 select-none">
        {currentWord.english.split(" ").map((subWord, wordIdx) => {
          return (
            <div key={wordIdx} className="flex gap-2.5">
              {subWord.split("").map((char, charIdx) => {
                const currentSequenceIndex = letterCounter;
                letterCounter++; // Track relative letter index in inputs sequence

                const activeSelection = userInputSequence[currentSequenceIndex];
                const displayChar = activeSelection ? activeSelection.char : "";

                return (
                  <button
                    key={charIdx}
                    disabled={isRunning || !displayChar}
                    onClick={() => handleRemoveAtIndex(currentSequenceIndex)}
                    className={`w-11 h-14 border-3 rounded-xl flex items-center justify-center font-pixel text-xl relative transition-all duration-150 ${
                      displayChar 
                        ? "border-black bg-yellow-100 text-stone-900 shadow-[3px_3px_0px_#000] hover:bg-red-100 hover:text-red-700 active:scale-95 cursor-pointer" 
                        : "border-dashed border-stone-400 bg-stone-50 text-transparent cursor-default"
                    }`}
                    title={displayChar ? "點擊字母或按倒退可以取消重選喔！" : ""}
                  >
                    {displayChar}
                    {/* Subtle lower line for active blank guide */}
                    <div className="absolute bottom-1.5 w-6 h-1 bg-stone-400/50 rounded" />
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full bg-[#FFF8E7] border-4 border-black rounded-3xl p-4 md:p-6 shadow-[8px_8px_0px_#000000] relative overflow-hidden">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b-4 border-black pb-4 mb-5 gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="mario-btn mario-btn-red text-[11px] px-3.5 py-1.5 text-white flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回城堡</span>
          </button>
          
          <div>
            <h2 className="text-xl md:text-2xl font-black text-stone-900 tracking-tight flex items-center gap-2">
              <span>Super Mario spelling Parkour! 🏃‍♂️</span>
            </h2>
            <p className="text-stone-500 font-bold text-xs">
              每拼對一個單字，Mario 就會奔跑 3 秒！挑戰 6 關救出碧姬公主並擁抱！ 💖 (可按空白鍵或點跳躍來躲避怪獸喔！)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Global coin dashboard */}
          <div className="flex items-center gap-1.5 bg-[#FFF] border-3 border-black text-stone-900 font-black px-3.5 py-1 rounded-2xl shadow-[2px_2px_0px_#000000]">
            <span className="text-xl animate-spin inline-block">🪙</span>
            <span className="font-pixel text-xs">COINS: <span className="text-amber-500 text-sm">{coinCount}</span></span>
          </div>
        </div>
      </div>

      {/* SETUP VIEW: Category options selection */}
      {gameState === "setup" && (
        <div className="py-6 flex flex-col items-center">
          <div className="max-w-xl text-center">
            <div className="text-7xl animate-bounce mb-4 select-none">🏁</div>
            <h3 className="text-2xl font-black text-[#E52521] mb-2 font-pixel">SELECT YOUR SPEEDWAY!</h3>
            <p className="text-stone-600 font-bold text-xs leading-relaxed mb-6">
              Mario 正整裝待發，準備穿越長長的磚塊賽道。
              <br />請先選擇要溫習拼寫的英語聽寫段落：
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
              {chapters.map((ch) => (
                <button
                  key={ch}
                  onClick={() => setSelectedChapter(ch)}
                  className={`px-4 py-3.5 border-3 rounded-2xl font-black text-xs md:text-sm text-left transition-all duration-150 ${
                    selectedChapter === ch
                      ? "border-black bg-[#FED42C] text-stone-900 shadow-[4px_4px_0px_#000000] -translate-y-0.5"
                      : "border-stone-350 bg-white text-stone-700 hover:border-black shadow-[2px_2px_0px_#000]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{ch === "All" ? "🌟 全部章節單詞大混戰" : `🍄 ${ch}`}</span>
                    {selectedChapter === ch && <span className="text-sm">🔴</span>}
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleStartGame}
              className="mario-btn mario-btn-yellow text-stone-950 px-10 py-5 font-black text-xl flex items-center justify-center gap-3 mx-auto shadow-[6px_6px_0px_#000000] animate-pulse"
            >
              <span>開始冒險 • START RUN! 🚀</span>
            </button>
          </div>
        </div>
      )}

      {/* GAMEPLAY ACTIVE VIEW */}
      {gameState === "playing" && currentWord && (
        <div className="flex flex-col gap-6">

          {/* RETRO 8-BIT RUNNING CANVAS SCREEN */}
          <div className={`w-full bg-[#5C94FC] border-4 border-black rounded-2xl relative h-40 md:h-48 overflow-hidden select-none shadow-[inset_4px_4px_0px_rgba(0,0,0,0.3)]`}>
            
            {/* Ambient cloud & skies design */}
            <div className="absolute top-3 left-4 bg-white/20 w-16 h-4 rounded-full" />
            <div className="absolute top-6 left-12 bg-white/30 w-10 h-3 rounded-full" />
            <div className="absolute top-4 right-1/4 bg-white/25 w-20 h-5 rounded-full" />
            <div className="absolute top-8 right-12 bg-white/15 w-12 h-3.5 rounded-full" />
            
            {/* Scrolling clouds or elements during run simulation */}
            <div className={`absolute inset-0 z-0 pointer-events-none flex items-center transition-transform ${isRunning ? "animate-scrolling-bg" : ""}`} 
                 style={{ 
                   backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.15) 15%, transparent 16%)`, 
                   backgroundSize: "60px 60px",
                   animationDuration: isRunning ? "1s" : "0s"
                 }} 
            />

            {/* Float coins on the path */}
            <div className="absolute inset-x-12 bottom-12 h-8 flex justify-between pointer-events-none z-10">
              {Array.from({ length: 9 }).map((_, i) => {
                const itemProg = (i + 1) * 10;
                const isCollected = marioProgress >= itemProg;
                return (
                  <div 
                    key={i} 
                    className={`text-base transition-all duration-300 ${isCollected ? "opacity-0 -translate-y-8 scale-50" : "animate-bounce"}`}
                    style={{ animationDelay: `${i * 120}ms` }}
                  >
                    🪙
                  </div>
                );
              })}
            </div>

            {/* Leftmost Retro Pipe Marker */}
            <div className="absolute left-1 bottom-4 w-10 h-10 flex flex-col items-center pointer-events-none z-10">
              <div className="w-8 h-3 bg-[#00A24A] border-2 border-black rounded-t"></div>
              <div className="w-6 h-7 bg-[#008A3E] border-x-2 border-b-2 border-black"></div>
            </div>

            {/* Obstacles / Interferences on the road with dynamic reaction alerts */}
            {OBSTACLES.map((obs, idx) => {
              const isPassed = marioProgress >= obs.progress;
              // Detect closeness
              const isClose = Math.abs(marioProgress - obs.progress) < 6;
              return (
                <div 
                  key={idx}
                  className="absolute bottom-4 transition-all duration-300 z-10"
                  style={{ left: `calc(4% + (${obs.progress}% * 0.72) + 14px)` }}
                >
                  <div className="flex flex-col items-center select-none relative">
                    {isClose && (
                      <div className="absolute h-5 -top-6 bg-[#E52521] text-white text-[8px] font-black border border-black rounded px-1.5 whitespace-nowrap leading-none flex items-center shadow-lg animate-bounce z-30">
                        {isJumping ? "DODGED! ⭐" : "JUMP QUICK! ⚡"}
                      </div>
                    )}
                    <span 
                      className={`text-xl filter drop-shadow select-none transition-transform duration-150 inline-block ${
                        isPassed && !isJumping ? "opacity-30 scale-75 rotate-45" : "animate-bounce"
                      }`}
                      style={{ animationDelay: `${idx * 150}ms` }}
                    >
                      {obs.emoji}
                    </span>
                    <span className="text-[7px] font-black text-black bg-white/90 border border-black rounded px-0.5 scale-75 whitespace-nowrap leading-none">
                      {obs.name}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Rightmost Princes Peach & Castle marker */}
            <div className="absolute right-2 bottom-4 w-16 h-28 flex flex-col justify-end items-center pointer-events-none z-10">
              {/* Retro Castle Tower */}
              <div className="w-12 bg-stone-300 border-2 border-black h-14 rounded-t-lg relative flex justify-between p-1">
                <div className="w-2.5 h-4 bg-orange-950 border border-black absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t" />
                {/* Turrets and battlements flag */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#E12521] text-white text-[8px] font-black border border-black px-1 leading-none shadow">
                  PEACH
                </div>
              </div>
              
              {/* Peach standing waiting beautifully */}
              <div className="absolute right-4 bottom-2 h-12 z-20 scale-x-[-1] animate-wobble">
                <MarioCharacterSprite character="peach" animation="idle" size={32} />
              </div>
            </div>

            {/* Ground Bricks track */}
            <div className="absolute bottom-0 inset-x-0 h-4 bg-amber-800 border-t-3 border-black flex overflow-hidden z-10">
              {/* Brick tile joints */}
              {Array.from({ length: 50 }).map((_, i) => (
                <div key={i} className="min-w-6 border-r border-black h-full bg-amber-850 opacity-90" />
              ))}
            </div>

            {/* MARIO MAIN RUNNER AVATAR WITH JUMP ANIMATING PHYSICS */}
            <div 
              className="absolute transition-all duration-1000 ease-out z-20"
              style={{ 
                left: `calc(4% + (${marioProgress}% * 0.72))`,
                bottom: isJumping ? "56px" : "8px",
                transform: isJumping ? "rotate(10deg) scale(1.15)" : "none",
                transition: isJumping 
                  ? "bottom 0.18s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.18s ease-out" 
                  : "bottom 0.3s ease-in, transform 0.3s ease-in, left 1s ease-out"
              }}
            >
              <div className="flex flex-col items-center relative">
                {/* Jump words bubble */}
                {isJumping && jumpText && (
                  <div className="absolute -top-7 px-1.5 py-0.5 bg-yellow-300 border border-black rounded text-[8px] font-black tracking-tighter text-black animate-bounce whitespace-nowrap leading-none z-30 shadow">
                    {jumpText}
                  </div>
                )}
                {/* Active speed-lines or speech balloon during 3s run */}
                {!isJumping && isRunning && (
                  <div className="absolute -top-7 px-2 py-0.5 bg-yellow-300 border border-black rounded text-[9px] font-black tracking-tighter text-black animate-bounce whitespace-nowrap leading-none select-none shadow">
                    YAHOO! SPEED RUNNING ({runSeconds}s)
                  </div>
                )}
                
                <MarioCharacterSprite 
                  character="mario" 
                  animation={isJumping ? "climb" : isRunning ? "walk" : "idle"} 
                  size={40} 
                />
              </div>
            </div>

            {/* Flag milestone poles helper */}
            <div className="absolute inset-x-12 bottom-4 h-1 flex justify-between pointer-events-none">
              {Array.from({ length: 11 }).map((_, i) => {
                const stepProg = i * 10;
                const isPassed = marioProgress >= stepProg;
                return (
                  <div key={i} className="relative flex flex-col items-center">
                    <div className={`w-0.5 h-3 ${isPassed ? "bg-stone-800" : "bg-stone-400"}`} />
                    {i > 0 && i < 10 && (
                      <span className="absolute -top-4 text-[8px] font-bold text-stone-300">
                        {i}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

          </div>

          {/* PLAYERS PROGRESS STATISTICS */}
          <div className="flex items-center justify-between bg-white border-3 border-black p-3 rounded-2xl shadow-[3px_3px_0px_#000]">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#E52521]">
              <span className="animate-pulse">🚩</span>
              <span>QUEST LIST: <span className="text-stone-900">{currentIndex + 1} / 6 題</span></span>
            </div>
            
            <div className="w-1/2 bg-stone-100 border-2 border-black rounded-lg h-4 relative overflow-hidden flex items-center">
              <div 
                className="bg-yellow-400 border-r-2 border-black h-full transition-all duration-300"
                style={{ width: `${marioProgress}%` }}
              />
              <span className="absolute inset-0 text-[9px] font-black text-center text-stone-900 leading-none flex items-center justify-center">
                MARIO RUN PROGRESS: {Math.round(marioProgress)}%
              </span>
            </div>

            <div className="text-[10px] font-black text-stone-500 flex items-center gap-1">
              <span>Chapter:</span>
              <span className="bg-[#FFF8E7] px-2 py-1 rounded-lg border-2 border-black text-stone-900 font-pixel">
                {currentWord.chapter}
              </span>
            </div>
          </div>

          {/* THE SPELLING WORKSPACE */}
          <div className={`bg-white border-4 border-black rounded-3xl p-5 shadow-[5px_5px_0px_#000] text-center transition-all ${isWrongAnswer ? "animate-shake bg-red-50 border-rose-500" : ""}`}>
            
            {/* Chinese Cue and Emoji display */}
            <div className="inline-block bg-[#FFF8E7] border-3 border-black px-6 py-3.5 rounded-2xl shadow-[3px_3px_0px_#000] mb-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="text-3xl">{currentWord.emoji}</span>
                <span className="text-xl md:text-2xl font-black text-stone-900 tracking-wide">
                  {currentWord.chinese}
                </span>
              </div>
              <span className="text-[10px] font-bold text-[#E52521] uppercase tracking-wider block">
                請拼出下方單字拼寫 • LOWERCASE
              </span>
            </div>

            {/* Slots guides */}
            {renderSlots()}

            {/* Scrambled Bubble letters board (Fades out chosen letters dynamically) */}
            {!isRunning && (
              <div className="flex flex-wrap justify-center gap-2.5 max-w-xl mx-auto mb-6">
                {scrambledLetters.map((item) => (
                  <button
                    key={`${item.char}-${item.id}`}
                    disabled={item.used}
                    onClick={() => handleLetterInput(item.char, item.id)}
                    className={`w-10 h-10 md:w-11 md:h-11 border-2 border-black bg-white rounded-lg flex items-center justify-center text-sm md:text-base font-black font-pixel hover:bg-yellow-200 hover:-translate-y-0.5 active:translate-y-0.5 transition-all shadow-[2px_2px_0px_#000] ${
                      item.used ? "opacity-0 pointer-events-none scale-50" : "cursor-pointer"
                    }`}
                  >
                    {item.char}
                  </button>
                ))}
              </div>
            )}

            {/* Action Bar controls */}
            <div className="flex flex-wrap justify-center items-center gap-3">
              <button
                onClick={handleClear}
                disabled={isRunning || userInputSequence.length === 0}
                className={`mario-btn mario-btn-yellow text-stone-900 border-2 px-5 py-2.5 text-xs font-black flex items-center gap-1.5 ${userInputSequence.length === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
              >
                <span>清除全部 🧹</span>
              </button>

              <button
                onClick={handleBackspace}
                disabled={isRunning || userInputSequence.length === 0}
                className={`mario-btn mario-btn-yellow text-stone-900 border-2 px-5 py-2.5 text-xs font-black flex items-center gap-1.5 ${userInputSequence.length === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
              >
                <Delete className="w-4 h-4" />
                <span>倒退 ⌫</span>
              </button>

              <button
                onClick={handleSubmitAnswer}
                disabled={isRunning || userInputSequence.length === 0}
                className="mario-btn mario-btn-red text-white border-2 px-8 py-3.5 text-sm font-black flex items-center gap-2 animate-bounce"
              >
                <Check className="w-5 h-5" />
                <span>確認送出 🏁</span>
              </button>

              <button
                type="button"
                onClick={triggerJump}
                className={`mario-btn bg-[#FF8E3C] hover:bg-[#FF7011] text-white border-2 px-6 py-2.5 text-xs font-black flex items-center gap-1.5 shadow-[2px_2px_0px_#000] active:scale-95 transition-all ${
                  isJumping ? "translate-y-0.5" : ""
                }`}
                title="按空白鍵或這裡可以起跳喔！"
              >
                <span>🦘 SPACE 跳躍</span>
              </button>

              <button
                onClick={handleSkipWord}
                disabled={isRunning}
                className="mario-btn bg-[#FFF8E7] hover:bg-[#FED42C] text-stone-800 border-2 border-dashed border-stone-500 px-4 py-2.5 text-xs font-black"
                title="Skip this question"
              >
                <span>跳過此題 ⏩</span>
              </button>
            </div>

            {/* Active Running status banner */}
            {isRunning && (
              <div className="mt-4 p-4 bg-sky-100 border-3 border-black rounded-2xl flex flex-col items-center gap-1 animate-pulse max-w-sm mx-auto">
                <span className="text-2xl animate-bounce">🏃‍♂️💨</span>
                <span className="text-xs font-black text-sky-800">
                  MARIO IS RUNNING FOR {runSeconds} SECONDS!
                </span>
                <span className="text-[10px] font-bold text-stone-500">
                  可以按下空白鍵或點選橘色按鈕在半空中跳躍喔！
                </span>
              </div>
            )}

          </div>

        </div>
      )}

      {/* FINAL REACHED / PRINCES PEACH RESCUED HUGGING CELEBRATION */}
      {gameState === "hugging" && (
        <div className="py-8 text-center flex flex-col items-center relative bg-gradient-to-b from-[#FFF0F5] to-[#FFE4E1] border-4 border-[#FFA6C9] rounded-3xl p-6 shadow-[8px_8px_0px_#FFA6C9]">
          
          {/* Confetti celebration bursts (CSS details) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl z-0">
            {floatingHearts.map((heart) => (
              <div
                key={heart.id}
                className="absolute text-2xl text-red-500 animate-float-heart"
                style={{
                  left: `${heart.left}%`,
                  bottom: `-10%`,
                  animationDelay: `${heart.delay}s`,
                  animationDuration: `${3 + Math.random() * 2}s`,
                  transform: `scale(${heart.scale})`,
                }}
              >
                💖
              </div>
            ))}
          </div>

          {/* Grand Victory Header Title Badge */}
          <div className="inline-flex items-center gap-2 bg-[#E52521] text-white border-4 border-black px-6 py-2.5 rounded-2xl text-sm md:text-base font-black shadow-[4px_4px_0px_#000] mb-6 z-10">
            <Star className="w-5 h-5 animate-spin text-yellow-300 fill-yellow-250" />
            <span>STAGE COMPLETED • 關卡完美全通！</span>
            <Star className="w-5 h-5 animate-spin text-yellow-300 fill-yellow-250" />
          </div>

          {/* Sweet Hugging stage with Mario and Peach side by side */}
          <div className="w-full max-w-lg bg-[#5C94FC] border-4 border-black rounded-2xl h-44 flex items-end justify-center gap-0 relative p-2 shadow-[inset_4px_4px_0px_rgba(0,0,0,0.3)] z-10 mb-6 overflow-hidden">
            {/* Ground */}
            <div className="absolute bottom-0 inset-x-0 h-4 bg-amber-800 border-t-3 border-black z-0" />
            
            {/* Hearts flying from the hug point */}
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1 z-30 pointer-events-none">
              <span className="text-3xl animate-bounce">❤️</span>
              <span className="text-3xl animate-bounce" style={{ animationDelay: "150ms" }}>💖</span>
              <span className="text-3xl animate-bounce" style={{ animationDelay: "300ms" }}>💕</span>
            </div>

            {/* MARIO AND PEACH SIDE BY SIDE HUGGING */}
            <div className="flex items-end justify-center z-10 gap-0 transform -translate-y-1 scale-125">
              
              {/* Mario win/joy state */}
              <div className="translate-x-1 text-center">
                <span className="text-[10px] block font-black text-black bg-yellow-200 border border-black rounded px-1 scale-75 animate-bounce leading-none">
                  瑪利歐 ❤️
                </span>
                <MarioCharacterSprite character="mario" animation="win" size={36} />
              </div>

              {/* Sweet kiss / heart marker center */}
              <span className="text-2xl animate-pulse self-center z-20 mx-[-4px]">💏</span>

              {/* Princess Peach in happy Win state! */}
              <div className="translate-x-[-4px] text-center scale-x-[-1]">
                <div className="scale-x-[-1]">
                  <span className="text-[10px] block font-black text-pink-600 bg-white border border-pink-300 rounded px-1 scale-75 animate-bounce leading-none">
                    碧姬公主 ❤️
                  </span>
                </div>
                <MarioCharacterSprite character="peach" animation="win" size={36} />
              </div>

            </div>

            {/* Little yellow gold coins background arc */}
            <div className="absolute inset-x-12 top-6 flex justify-between opacity-40">
              <span className="text-xl">🏆</span>
              <span className="text-xl">⭐️</span>
              <span className="text-xl">🌟</span>
              <span className="text-xl">⭐️</span>
              <span className="text-xl">🏆</span>
            </div>
          </div>

          <div className="z-10 max-w-md">
            <h3 className="text-2xl md:text-3xl font-black text-stone-900 mb-2">
              💖 成功救出碧姬公主 💖
            </h3>
            
            <p className="text-[#E12521] font-black text-lg md:text-xl tracking-wide mb-3 animate-pulse">
              公主給了瑪利歐一個溫暖又深情的擁抱！
            </p>

            <div className="bg-white/80 border-3 border-black p-4 rounded-2xl text-xs md:text-sm font-bold text-stone-700 leading-relaxed mb-6 shadow-sm">
              恭喜，你在
              <span className="text-amber-500 font-extrabold px-1 text-base font-pixel">{selectedChapter}</span>
              段落挑戰中，以驚人的毅力連續拼對 6 道聽寫單詞關卡！
              <br />
              一路上拾取了大量的黃金金幣，為瑪利歐王國重新帶來了和平與喜悅！
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={handleStartGame}
                className="mario-btn mario-btn-red text-white text-xs md:text-sm px-6 py-3 font-black flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>再次挑戰現有段落</span>
              </button>

              <button
                onClick={() => setGameState("setup")}
                className="mario-btn mario-btn-yellow text-stone-900 text-xs md:text-sm px-6 py-3 font-black flex items-center gap-1.5"
              >
                <Award className="w-4 h-4 animate-spin" />
                <span>切換其他單詞段落</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Floating Hearts Animation Keyframes stylesheet injection */}
      <style>{`
        @keyframes floatingHeartsPulse {
          0% { transform: translateY(0) scale(0.6); opacity: 0; }
          12% { opacity: 1; }
          90% { opacity: 0.9; }
          100% { transform: translateY(-300px) scale(1.1); opacity: 0; }
        }
        .animate-float-heart {
          animation: floatingHeartsPulse 4s linear infinite;
        }

        @keyframes scrollingBgAnim {
          0% { background-position-x: 0px; }
          100% { background-position-x: -60px; }
        }
        .animate-scrolling-bg {
          animation: scrollingBgAnim 1s linear infinite;
        }
      `}</style>

    </div>
  );
}

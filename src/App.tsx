import React, { useState } from "react";
import Header from "./components/Header";
import WordListReview from "./components/WordListReview";
import EmojiDetective from "./components/EmojiDetective";
import ChMatchMatch from "./components/ChMatchMatch";
import SpellingBee from "./components/SpellingBee";
import WordSearch from "./components/WordSearch";
import MemoryGame from "./components/MemoryGame";
import TugOfWar from "./components/TugOfWar";
import GooseChase from "./components/GooseChase";
import DuoXiaoXiaoLe from "./components/DuoXiaoXiaoLe";
import ClimbLadder from "./components/ClimbLadder";
import MarioRunParkour from "./components/MarioRunParkour";
import { Sparkles, BookOpen, Crown, Play, Trophy, HelpCircle } from "lucide-react";
import marioBanner from "./assets/images/mario_game_banner_1780816602934.png";

type ActiveView = 
  | "menu" 
  | "word_review" 
  | "emoji_detective" 
  | "match_match" 
  | "spelling_bee" 
  | "word_search" 
  | "memory_game" 
  | "tug_of_war_5" 
  | "tug_of_war_10" 
  | "spelling_bee_3" 
  | "goose_chase" 
  | "duo_xiaoxiaole" 
  | "climb_ladder_3" 
  | "climb_ladder_4"
  | "mario_parkour";

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>("menu");

  const handleBackToMenu = () => {
    setActiveView("menu");
  };

  const selectGame = (view: ActiveView) => {
    setActiveView(view);
  };

  // Define games metadata for rendering cards on menu
  const gameCards = [
    {
      id: "emoji_detective",
      title: "1) Star Detective 🌟",
      subTitle: "超級星星表情偵探",
      description: "辨別正確英文，收集閃耀星星！庫巴魔王會在下方給予中文提醒引導！",
      emoji: "⭐️",
      color: "bg-pink-100 hover:bg-pink-150 border-pink-300 text-pink-700",
      badge: "瑪利歐闖關 🔴"
    },
    {
      id: "match_match",
      title: "2) Match Match 🍄",
      subTitle: "神奇蘑菇中英速配",
      description: "5塊神奇蘑菇中英字卡配對消除，挑戰大腦記憶反應！",
      emoji: "🍄",
      color: "bg-rose-100 hover:bg-rose-150 border-rose-300 text-rose-750",
      badge: "雙人接力 🟢"
    },
    {
      id: "spelling_bee",
      title: "3) Spelling Bee 🪙",
      subTitle: "黃金金幣拼字挑戰",
      description: "點擊字母收集閃亮金幣！帶自動 Finger Space 提示，拼出完美單詞！",
      emoji: "🪙",
      color: "bg-amber-100 hover:bg-amber-150 border-amber-300 text-amber-700",
      badge: "極速拼字 ⚡"
    },
    {
      id: "mario_parkour",
      title: "4) Spelling Run 🏃‍♂️",
      subTitle: "瑪利歐極速英語跑酷",
      description: "每拼寫正確一個單詞，瑪利歐就可以向前跑動 3 秒！挑戰 6 關，抵達城堡拯救碧姬公主並甜蜜擁抱！",
      emoji: "🏃‍♂️",
      color: "bg-sky-100 hover:bg-sky-150 border-sky-300 text-sky-700",
      badge: "熱門跑酷 🏁"
    },
    {
      id: "word_search",
      title: "6) Maze Search 🐢",
      subTitle: "庫巴龜殼字母迷宮",
      description: "庫巴將英文標誌隨機藏在字母迷宮中！找出全部藏匿英文就可以獲得一條生命！",
      emoji: "🐢",
      color: "bg-cyan-100 hover:bg-cyan-150 border-cyan-300 text-cyan-700",
      badge: "迷宮探索 🧭"
    },
    {
      id: "memory_game",
      title: "8) Fire Flower 🧠",
      subTitle: "火之花瞬時記憶",
      description: "10秒快速記憶！吃下火之花球，預測是哪個好朋友或單字悄悄不見了？",
      emoji: "🔥",
      color: "bg-indigo-100 hover:bg-indigo-150 border-indigo-300 text-indigo-700",
      badge: "大腦特訓 ⚡"
    },
    {
      id: "tug_of_war_5",
      title: "9) Yoshi War (5題) 🦖",
      subTitle: "耀西島 5 回合力量對決",
      description: "雙人分隊對戰！騎上耀西，看中文比拼輸入英文，搶佔優勢！",
      emoji: "🦖",
      color: "bg-purple-100 hover:bg-purple-150 border-purple-300 text-purple-700",
      badge: "雙人 PK 🤼‍♂️"
    },
    {
      id: "tug_of_war_10",
      title: "10) Peach Rescue (10題) 👑",
      subTitle: "拯救碧姬公主 10回合決戰",
      description: "拉長拉拉線大比拼！答題快準狠，向你的一側拉近並拯救碧姬公主！",
      emoji: "👑",
      color: "bg-violet-100 hover:bg-violet-150 border-violet-300 text-violet-750",
      badge: "雙人拔河 ⚔️"
    },
    {
      id: "spelling_bee_3",
      title: "11) Spelling Bee 3 ⚡",
      subTitle: "閃電黃金拼字拉力賽",
      description: "三回合競速極致對仗！誰答對得最多最快，就可以獲得超級獎金！",
      emoji: "⚡",
      color: "bg-orange-100 hover:bg-orange-150 border-orange-300 text-orange-700",
      badge: "急速黃金 🪙"
    },
    {
      id: "goose_chase",
      title: "12) Cape Feathers 🧺",
      subTitle: "披風羽毛天降戰",
      description: "經典飛天白鵝對仗！拖曳飛天鵝到己方道具籃，擊敗對手的白鵝！",
      emoji: "🧺",
      color: "bg-emerald-100 hover:bg-emerald-150 border-emerald-300 text-emerald-750",
      badge: "雙人飛天 🦢"
    },
    {
      id: "duo_xiaoxiaole",
      title: "Brick Eliminator 🧱",
      subTitle: "同屏雙人消除磚塊大戰",
      description: "專屬各半屏幕雙人消消樂！清除擋在你面前的中英文相符磚塊，爭奪消除大王！",
      emoji: "🧱",
      color: "bg-teal-100 hover:bg-teal-150 border-teal-300 text-teal-750",
      badge: "雙玩家消消樂 🤝"
    },
    {
      id: "climb_ladder_3",
      title: "Climb Ladder (3人) 🪜",
      subTitle: "三人城堡爬行大對抗",
      description: "碧姬公主城堡爬爬挑戰！四選一多級選項，看誰的手指動得比庫巴還快！",
      emoji: "🧗",
      color: "bg-blue-100 hover:bg-blue-150 border-blue-300 text-blue-750",
      badge: "三人分組 🏰"
    },
    {
      id: "climb_ladder_4",
      title: "Climb Ladder (4人) 🪜",
      subTitle: "四人超級庫巴城堡爭霸",
      description: "終極 4 名玩家多人大亂鬥！每前進一步都將點亮城堡。看看誰能最終救下公主！",
      emoji: "🏰",
      color: "bg-red-100 hover:bg-red-150 border-red-300 text-red-750",
      badge: "四人大亂鬥 🏆"
    }
  ];

  return (
    <div className="min-h-screen mario-sky-bg text-[#2D2D2D] p-4 md:p-6 pb-12 flex flex-col items-center">
      <div className="w-full max-w-7xl animate-fade-in">
        <Header onBackToMenu={handleBackToMenu} currentGame={activeView === "menu" ? null : activeView} />

        <main className="w-full">
          {activeView === "menu" && (
            <div className="animate-fade-in col-span-1">
              
              {/* Retro Mario Graphic Banner Scene */}
              <div className="w-full bg-[#FFF8E7] border-4 border-black rounded-3xl p-4 md:p-5 mb-8 shadow-[8px_8px_0px_#000000] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="w-full md:w-3/5 border-4 border-black rounded-2xl overflow-hidden shadow-[4px_4px_0px_#000000] relative bg-[#5C94FC] h-48 md:h-64 flex items-center justify-center">
                  <img 
                    src={marioBanner} 
                    alt="Mario Adventure" 
                    className="w-full h-full object-cover select-none pointer-events-none"
                    referrerPolicy="no-referrer"
                  />
                  {/* Glass Reflex overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none" />
                </div>
                <div className="w-full md:w-2/5 text-center md:text-left flex flex-col justify-center">
                  <div className="inline-flex items-center gap-1.5 bg-[#E52521] border-2 border-black text-white px-3 py-1 rounded-xl text-xs font-black shadow-[2px_2px_0px_#000] mb-3 self-center md:self-start">
                    <span className="animate-bounce">🔴</span>
                    <span>STAGE 1-1 STARTS NOW!</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-black text-stone-900 tracking-tight leading-normal mb-2 font-pixel text-[#E52521]">
                    MARIO WORLD!
                  </h3>
                  <p className="text-stone-700 font-bold text-xs leading-relaxed mb-4">
                    這是專為 Class 3A 打造的 <span className="text-[#E52521] font-black">100% 瑪利歐冒險風格</span> 英語大挑戰！
                    <br />你可以和瑪利歐 🔴、路易吉 🟢、碧姬公主 🍑 與奇諾比奧 🍄 攜手出發，吃下超級蘑菇、收集星星與金幣，打敗庫巴城堡的怪物！
                  </p>
                  <div className="flex gap-2 justify-center md:justify-start">
                    <span className="text-3xl animate-bounce">🍄</span>
                    <span className="text-3xl animate-pulse">⭐️</span>
                    <span className="text-3xl animate-spin">🪙</span>
                    <span className="text-3xl animate-bounce" style={{ animationDelay: "150ms" }}>🦖</span>
                  </div>
                </div>
              </div>

              {/* Step 1 Prominent Notice Banner (Word list review requested!) */}
              <div className="bg-[#FFF8E7] border-4 border-black rounded-2xl p-6 md:p-8 text-center shadow-[6px_6px_0px_#000000] mb-8 relative overflow-hidden">
                <div className="absolute top-2 left-2 text-[#ff9900] text-6xl opacity-15 select-none pointer-events-none font-black font-pixel">?</div>
                <div className="absolute bottom-2 right-2 text-[#ff9910] text-6xl opacity-15 select-none pointer-events-none font-black font-pixel">*</div>
                
                <p className="text-[#E52521] font-black text-sm tracking-wider uppercase mb-1">
                  🍄 Step 1 • 進入蘑菇屋溫習單詞 📚
                </p>
                <h2 className="text-2xl md:text-3xl font-black text-stone-900 mb-3">
                  🌟 2026.6.23 English Dictation 單詞溫習 🌟
                </h2>
                <p className="text-stone-700 font-bold text-xs md:text-sm max-w-2xl mx-auto mb-5 leading-relaxed">
                  老師在上方幫大家備好了本次聽寫的全部 45 個英語單詞囉！
                  附帶真人生動發音、趣味 Emojis 導讀。
                  <span className="font-extrabold text-[#E52521]"> 冒險提示：熟記單詞的讀音與中文對應，才可以更輕鬆通關後續的庫巴城堡遊戲喔！</span>
                </p>

                <button
                  onClick={() => selectGame("word_review")}
                  className="mario-btn mario-btn-yellow text-stone-900 px-8 py-4 font-black text-lg flex items-center justify-center gap-2.5 mx-auto cursor-pointer"
                >
                  <BookOpen className="w-6 h-6 animate-pulse" />
                  <span>進入單詞庫 (Word List) 溫習 📣</span>
                </button>
              </div>

              {/* Step 2 Game Selection Dashboard */}
              <div className="mb-6 text-center">
                <span className="text-xs font-black text-white bg-red-650 bg-[#E52521] border-2 border-black px-4 py-1.5 rounded-xl max-w-sm mx-auto mb-2 inline-block shadow-[2px_2px_0px_#000000] uppercase">
                  🎮 STEP 2 • CHOOSE A GAME 🎮
                </span>
                <h3 
                  style={{ textShadow: "2px 2px 0px #000000" }}
                  className="text-2xl md:text-3xl font-black text-[#FED42C] flex items-center justify-center gap-1.5"
                >
                  <span>Super Mario 3A 英語闖關機 👾</span>
                </h3>
                <p className="text-white drop-shadow font-bold text-xs mt-1">
                  支援雙人、三人和四人同步在線！累積金幣、收集星星，努力登頂為王吧！🍄
                </p>
              </div>

              {/* Game Cards Grid Dashboard */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {gameCards.map((game) => (
                  <div
                    key={game.id}
                    onClick={() => selectGame(game.id as ActiveView)}
                    className="group cursor-pointer bg-white text-stone-800 rounded-xl p-5 border-4 border-black hover:bg-[#FED42C] hover:text-black transition-all duration-150 shadow-[5px_5px_0px_#000000] hover:shadow-[7px_7px_0px_#000000] hover:-translate-y-1 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000000] relative flex flex-col justify-between overflow-hidden min-h-[220px] select-none"
                  >
                    
                    {/* Badge top corner */}
                    <div className="absolute top-2.5 right-2.5 bg-[#FFF8E7] border-2 border-black text-stone-955 px-2 py-0.5 rounded-lg text-[9px] font-black shadow-sm group-hover:bg-white">
                      {game.badge}
                    </div>

                    <div>
                      {/* Logo and Headings */}
                      <div className="text-4xl mb-3 block group-hover:scale-110 transition-transform duration-200 pointer-events-none">
                        {game.emoji}
                      </div>

                      <h4 className="text-base font-black leading-snug tracking-tight">
                        {game.title}
                      </h4>
                      <p className="text-xs font-bold text-[#E52521] opacity-90 mt-0.5 group-hover:text-stone-900">
                        {game.subTitle}
                      </p>
                      
                      <p className="text-[11px] font-bold text-stone-600 leading-relaxed mt-2.5 line-clamp-3 group-hover:text-stone-900 font-sans">
                        {game.description}
                      </p>
                    </div>

                    {/* Footer interactive hints */}
                    <div className="mt-4 flex items-center justify-between text-[10px] font-black">
                      <span className="flex items-center gap-1 text-stone-500 group-hover:text-stone-800">
                        <span className="text-amber-500 animate-spin inline-block">🪙</span>
                        <span>Mario Style Edition</span>
                      </span>
                      <span className="mario-btn mario-btn-red text-[10px] px-2.5 py-1 text-white group-hover:bg-white group-hover:text-[#E52521] select-none">
                        點擊挑戰 🚀
                      </span>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Render individual games router viewpoints */}
          {activeView === "word_review" && (
            <WordListReview 
              onBack={handleBackToMenu} 
              onSelectChapter={(ch) => console.log(ch)} 
            />
          )}

          {activeView === "emoji_detective" && (
            <EmojiDetective onBack={handleBackToMenu} />
          )}

          {activeView === "match_match" && (
            <ChMatchMatch onBack={handleBackToMenu} />
          )}

          {activeView === "spelling_bee" && (
            <SpellingBee onBack={handleBackToMenu} />
          )}

          {activeView === "mario_parkour" && (
            <MarioRunParkour onBack={handleBackToMenu} />
          )}

          {activeView === "word_search" && (
            <WordSearch onBack={handleBackToMenu} />
          )}

          {activeView === "memory_game" && (
            <MemoryGame onBack={handleBackToMenu} />
          )}

          {activeView === "tug_of_war_5" && (
            <TugOfWar onBack={handleBackToMenu} roundsCount={5} />
          )}

          {activeView === "tug_of_war_10" && (
            <TugOfWar onBack={handleBackToMenu} roundsCount={10} />
          )}

          {activeView === "spelling_bee_3" && (
            <SpellingBee onBack={handleBackToMenu} isCompetitionMode={true} />
          )}

          {activeView === "goose_chase" && (
            <GooseChase onBack={handleBackToMenu} />
          )}

          {activeView === "duo_xiaoxiaole" && (
            <DuoXiaoXiaoLe onBack={handleBackToMenu} />
          )}

          {activeView === "climb_ladder_3" && (
            <ClimbLadder onBack={handleBackToMenu} playersCount={3} />
          )}

          {activeView === "climb_ladder_4" && (
            <ClimbLadder onBack={handleBackToMenu} playersCount={4} />
          )}
        </main>
      </div>

      {/* Embedded CSS Animations */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(244, 63, 94, 0.05);
          border-radius: 999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(244, 63, 94, 0.2);
          border-radius: 999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(244, 63, 94, 0.4);
        }

        @keyframes wobble {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-3px) rotate(1deg); }
        }
        .animate-wobble {
          animation: wobble 4s ease-in-out infinite;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.25s ease-in-out double;
        }

        .shake-animation {
          animation: shake 0.3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

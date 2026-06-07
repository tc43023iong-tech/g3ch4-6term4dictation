import React, { useState } from "react";
import { Word, WORD_LIST } from "../data";
import { Search, Volume2, BookOpen, Star, Sparkles } from "lucide-react";
import { playCorrectSound } from "../utils/sound";

interface WordListReviewProps {
  onBack: () => void;
  onSelectChapter: (chapter: string) => void;
}

export default function WordListReview({ onBack, onSelectChapter }: WordListReviewProps) {
  const [activeChapter, setActiveChapter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const chapters = ["All", "Part 1 (01-15)", "Part 2 (16-30)", "Part 3 (31-45)"];

  const speakWord = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.85; // Slightly slower for primary kids
      window.speechSynthesis.speak(utterance);
      playCorrectSound();
    } else {
      alert("您的瀏覽器不支援語音播放。");
    }
  };

  const filteredWords = WORD_LIST.filter((w) => {
    const matchesChapter = activeChapter === "All" || w.chapter === activeChapter;
    const matchesSearch = 
      w.english.toLowerCase().includes(searchQuery.toLowerCase()) || 
      w.chinese.includes(searchQuery);
    return matchesChapter && matchesSearch;
  });

  return (
    <div className="w-full bg-pink-50/50 p-6 rounded-3xl border-4 border-pink-200 shadow-xl relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-2 right-4 text-pink-200 text-6xl opacity-20 pointer-events-none select-none">🎀</div>
      <div className="absolute bottom-4 left-6 text-pink-200 text-6xl opacity-20 pointer-events-none select-none">🎈</div>

      <div className="text-center mb-6">
        <h2 className="text-3xl font-extrabold text-pink-600 mb-1 flex items-center justify-center gap-2">
          <span>📚 English Words Library 📚</span>
        </h2>
        <p className="text-pink-500 font-medium text-sm">先來溫習這學期的單詞，點擊可以發音哦！🍼</p>
      </div>

      {/* Chapters Selection tab */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
        {chapters.map((ch) => (
          <button
            key={ch}
            onClick={() => setActiveChapter(ch)}
            className={`px-4 py-2 rounded-full font-bold text-sm border-2 shadow-sm transition-all duration-150 cursor-pointer ${
              activeChapter === ch
                ? "bg-pink-400 border-pink-500 text-white scale-105"
                : "bg-white border-pink-200 text-pink-600 hover:bg-pink-100"
            }`}
          >
            {ch === "All" ? "🌟 全部單詞" : ch}
          </button>
        ))}
      </div>

      {/* Search Input Bar */}
      <div className="max-w-md mx-auto mb-6 relative">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-pink-400">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          placeholder="搜尋單詞或中文意思..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white border-3 border-pink-200 focus:border-pink-400 focus:outline-none rounded-full text-pink-700 font-medium placeholder-pink-300 shadow-inner text-base"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-pink-400 hover:text-pink-600 font-bold"
          >
            ✕
          </button>
        )}
      </div>

      {/* Grid displaying the list of cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {filteredWords.map((word) => (
          <div
            key={word.id}
            onClick={() => speakWord(word.english)}
            className="group cursor-pointer bg-white hover:bg-pink-50 border-3 border-pink-100 hover:border-pink-300 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md hover:-translate-y-1 active:translate-y-0 transition-all duration-200 relative overflow-hidden"
          >
            <div className="absolute top-1 right-2 text-pink-300/30 font-bold text-[10px]">
              {word.chapter.includes("Dict") ? "Dict" : word.chapter.substring(0, 5)}
            </div>
            
            <span className="text-4xl mb-2 group-hover:scale-125 transition-transform duration-200 block">
              {word.emoji}
            </span>
            
            <h3 className="text-base font-bold text-slate-800 break-words w-full px-1 mb-1">
              {word.english}
            </h3>
            
            <p className="text-xs text-pink-500 font-semibold bg-pink-100/50 px-2 py-0.5 rounded-full select-none">
              {word.chinese}
            </p>

            <div className="mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-pink-400 flex items-center justify-center gap-1 text-[10px] font-bold">
              <Volume2 className="w-3.5 h-3.5 animate-bounce" />
              <span>點擊發音</span>
            </div>
          </div>
        ))}

        {filteredWords.length === 0 && (
          <div className="col-span-full py-12 text-center text-pink-400 font-bold">
            💡 找不到符合條件的單詞。再試試其他搜尋詞吧！
          </div>
        )}
      </div>

      <div className="flex justify-center gap-4 mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2.5 bg-slate-400 hover:bg-slate-500 text-white rounded-full font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all border-b-4 border-slate-600 flex items-center gap-2 cursor-pointer"
        >
          <span>🏠 返回主頁</span>
        </button>
      </div>
    </div>
  );
}

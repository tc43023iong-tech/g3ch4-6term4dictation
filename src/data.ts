export interface Word {
  id: string;
  english: string;
  chinese: string;
  emoji: string;
  chapter: string;
}

export const WORD_LIST: Word[] = [
  // Part 1: Words 1-15 (Actions, Relations, Feelings)
  { id: "d_1", english: "play with", chinese: "玩耍", emoji: "🧸", chapter: "Part 1 (01-15)" },
  { id: "d_2", english: "look after", chinese: "照顧", emoji: "🐱", chapter: "Part 1 (01-15)" },
  { id: "d_3", english: "talk to", chinese: "談話", emoji: "💬", chapter: "Part 1 (01-15)" },
  { id: "d_4", english: "listen to", chinese: "聆聽", emoji: "🎧", chapter: "Part 1 (01-15)" },
  { id: "d_5", english: "fight with", chinese: "打架", emoji: "🥊", chapter: "Part 1 (01-15)" },
  { id: "d_6", english: "argue with", chinese: "爭吵", emoji: "🗣️", chapter: "Part 1 (01-15)" },
  { id: "d_7", english: "shout at", chinese: "叫喊", emoji: "📢", chapter: "Part 1 (01-15)" },
  { id: "d_8", english: "play tricks on", chinese: "作弄", emoji: "🃏", chapter: "Part 1 (01-15)" },
  { id: "d_9", english: "laugh at", chinese: "嘲笑", emoji: "😂", chapter: "Part 1 (01-15)" },
  { id: "d_10", english: "stepsisters", chinese: "繼姐妹", emoji: "👯‍♀️", chapter: "Part 1 (01-15)" },
  { id: "d_11", english: "gentle", chinese: "溫柔", emoji: "🌸", chapter: "Part 1 (01-15)" },
  { id: "d_12", english: "patient", chinese: "耐心的", emoji: "⏳", chapter: "Part 1 (01-15)" },
  { id: "d_13", english: "mean", chinese: "刻薄的", emoji: "👿", chapter: "Part 1 (01-15)" },
  { id: "d_14", english: "problems", chinese: "問題", emoji: "❓", chapter: "Part 1 (01-15)" },
  { id: "d_15", english: "changed", chinese: "已改變", emoji: "🔄", chapter: "Part 1 (01-15)" },

  // Part 2: Words 16-30 (Activities, School subjects)
  { id: "d_16", english: "only", chinese: "只有", emoji: "☝️", chapter: "Part 2 (16-30)" },
  { id: "d_17", english: "agree", chinese: "同意", emoji: "👍", chapter: "Part 2 (16-30)" },
  { id: "d_18", english: "cookbook", chinese: "食譜", emoji: "📖", chapter: "Part 2 (16-30)" },
  { id: "d_19", english: "won", chinese: "贏得", emoji: "🏆", chapter: "Part 2 (16-30)" },
  { id: "d_20", english: "prize", chinese: "獎品", emoji: "🎁", chapter: "Part 2 (16-30)" },
  { id: "d_21", english: "subject", chinese: "科目", emoji: "📚", chapter: "Part 2 (16-30)" },
  { id: "d_22", english: "English", chinese: "英語", emoji: "🇬🇧", chapter: "Part 2 (16-30)" },
  { id: "d_23", english: "Chinese", chinese: "中文", emoji: "🇨🇳", chapter: "Part 2 (16-30)" },
  { id: "d_24", english: "do sums", chinese: "做算術", emoji: "➕", chapter: "Part 2 (16-30)" },
  { id: "d_25", english: "Music", chinese: "音樂", emoji: "🎵", chapter: "Part 2 (16-30)" },
  { id: "d_26", english: "sing songs", chinese: "唱歌", emoji: "🎤", chapter: "Part 2 (16-30)" },
  { id: "d_27", english: "in front of", chinese: "在...前面", emoji: "🧑‍🤝‍🧑", chapter: "Part 2 (16-30)" },
  { id: "d_28", english: "amazing", chinese: "令人驚訝", emoji: "🤩", chapter: "Part 2 (16-30)" },
  { id: "d_29", english: "share", chinese: "分享", emoji: "🍕", chapter: "Part 2 (16-30)" },
  { id: "d_30", english: "play ball games", chinese: "玩球類運動", emoji: "🏀", chapter: "Part 2 (16-30)" },

  // Part 3: Words 31-45 (Qualities, Characters, Stories)
  { id: "d_31", english: "foolish", chinese: "愚蠢的", emoji: "🤪", chapter: "Part 3 (31-45)" },
  { id: "d_32", english: "clever", chinese: "聰明的", emoji: "💡", chapter: "Part 3 (31-45)" },
  { id: "d_33", english: "poor", chinese: "可憐的/貧窮的", emoji: "🥺", chapter: "Part 3 (31-45)" },
  { id: "d_34", english: "rich", chinese: "富有", emoji: "💰", chapter: "Part 3 (31-45)" },
  { id: "d_35", english: "ugly", chinese: "醜陋的", emoji: "👹", chapter: "Part 3 (31-45)" },
  { id: "d_36", english: "brave", chinese: "勇敢的", emoji: "⚔️", chapter: "Part 3 (31-45)" },
  { id: "d_37", english: "timid", chinese: "膽小的", emoji: "🐭", chapter: "Part 3 (31-45)" },
  { id: "d_38", english: "arrive", chinese: "到達", emoji: "🛬", chapter: "Part 3 (31-45)" },
  { id: "d_39", english: "leave", chinese: "離開", emoji: "🛫", chapter: "Part 3 (31-45)" },
  { id: "d_40", english: "drop", chinese: "掉落", emoji: "💧", chapter: "Part 3 (31-45)" },
  { id: "d_41", english: "find", chinese: "找到", emoji: "🔑", chapter: "Part 3 (31-45)" },
  { id: "d_42", english: "fisherman", chinese: "漁夫", emoji: "🎣", chapter: "Part 3 (31-45)" },
  { id: "d_43", english: "wife", chinese: "妻子", emoji: "👰", chapter: "Part 3 (31-45)" },
  { id: "d_44", english: "hut", chinese: "小屋", emoji: "🏡", chapter: "Part 3 (31-45)" },
  { id: "d_45", english: "queen", chinese: "女王", emoji: "👑", chapter: "Part 3 (31-45)" }
];

import React, { useState, useEffect } from "react";
import { Heart, Camera, Sparkles, Plus, CheckCircle2, Circle, Send, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getFamilyAffirmation } from "./services/geminiService";

// --- Types ---
interface Gratitude {
  id: number;
  author: string;
  content: string;
  created_at: string;
}

interface Memory {
  id: number;
  title: string;
  image_url: string;
  created_at: string;
}

interface Challenge {
  id: number;
  task: string;
  completed: boolean;
}

interface Mood {
  id: number;
  member: string;
  mood: string;
  created_at: string;
}

// --- Components ---

const Header = () => (
  <header className="py-12 text-center">
    <motion.h1 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-6xl font-serif text-olive mb-2"
    >
      Family Bloom
    </motion.h1>
    <p className="text-warm-brown/60 italic font-serif">행복한 우리 가족의 화원</p>
  </header>
);

const GratitudeWall = ({ posts, onAdd, onDelete }: { posts: Gratitude[], onAdd: (author: string, content: string) => void, onDelete: (id: number) => void }) => {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (author && content) {
      onAdd(author, content);
      setAuthor("");
      setContent("");
    }
  };

  return (
    <section className="mb-16">
      <div className="flex items-center gap-2 mb-6">
        <Heart className="text-red-400 fill-red-400 w-5 h-5" />
        <h2 className="text-2xl font-serif text-olive">감사 나누기</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <AnimatePresence mode="popLayout">
          {posts.map((post) => (
            <motion.div
              key={post.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-soft-cream relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-olive/10 group-hover:bg-olive/30 transition-colors" />
              <button 
                onClick={() => onDelete(post.id)}
                className="absolute top-4 right-4 text-warm-brown/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <p className="text-lg mb-4 italic leading-relaxed">"{post.content}"</p>
              <div className="flex justify-between items-center text-sm text-warm-brown/50">
                <span className="font-medium">- {post.author}</span>
                <span>{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="bg-soft-cream/50 p-8 rounded-[2rem] border border-soft-cream max-w-2xl mx-auto">
        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="누가 썼나요? (예: 아빠, 지은)"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="bg-white px-6 py-3 rounded-full border border-soft-cream focus:outline-none focus:ring-2 focus:ring-olive/20"
          />
          <textarea
            placeholder="오늘 감사한 일을 적어보세요..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="bg-white px-6 py-4 rounded-3xl border border-soft-cream focus:outline-none focus:ring-2 focus:ring-olive/20 min-h-[100px]"
          />
          <button
            type="submit"
            className="bg-olive text-white px-8 py-3 rounded-full font-medium hover:bg-olive/90 transition-all flex items-center justify-center gap-2 self-end"
          >
            <Send className="w-4 h-4" />
            나누기
          </button>
        </div>
      </form>
    </section>
  );
};

const DailyChallenge = ({ challenges, onToggle, onAdd, onDelete }: { challenges: Challenge[], onToggle: (id: number, completed: boolean) => void, onAdd: (task: string) => void, onDelete: (id: number) => void }) => {
  const [newTask, setNewTask] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask) {
      onAdd(newTask);
      setNewTask("");
    }
  };

  return (
    <section className="mb-16">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-yellow-500 w-5 h-5" />
        <h2 className="text-2xl font-serif text-olive">오늘의 미션</h2>
      </div>
      
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-soft-cream max-w-3xl mx-auto">
        <div className="space-y-4 mb-8">
          {challenges.length === 0 && <p className="text-center text-warm-brown/40 py-8">아직 미션이 없어요. 새로운 미션을 추가해보세요!</p>}
          {challenges.map((c) => (
            <div 
              key={c.id} 
              onClick={() => onToggle(c.id, !c.completed)}
              className="flex items-center gap-4 p-4 rounded-2xl hover:bg-soft-cream/30 cursor-pointer transition-colors group"
            >
              {c.completed ? (
                <CheckCircle2 className="text-olive w-6 h-6" />
              ) : (
                <Circle className="text-warm-brown/20 w-6 h-6 group-hover:text-olive/40" />
              )}
              <span className={`text-lg flex-1 ${c.completed ? 'line-through text-warm-brown/30' : 'text-warm-brown'}`}>
                {c.task}
              </span>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
                className="text-warm-brown/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            placeholder="새로운 가족 미션 추가..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-1 bg-soft-cream/30 px-6 py-3 rounded-full border border-soft-cream focus:outline-none focus:ring-2 focus:ring-olive/20"
          />
          <button type="submit" className="p-3 bg-olive text-white rounded-full hover:bg-olive/90 transition-all">
            <Plus className="w-6 h-6" />
          </button>
        </form>
      </div>
    </section>
  );
};

const MemoryWall = ({ memories, onAdd, onDelete }: { memories: Memory[], onAdd: (title: string, url: string) => void, onDelete: (id: number) => void }) => {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && url) {
      onAdd(title, url);
      setTitle("");
      setUrl("");
      setShowForm(false);
    }
  };

  return (
    <section className="mb-16">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Camera className="text-blue-400 w-5 h-5" />
          <h2 className="text-2xl font-serif text-olive">추억 보관함</h2>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="text-sm font-medium text-olive hover:underline flex items-center gap-1"
        >
          <Plus className="w-4 h-4" /> 추억 추가
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit}
            className="bg-soft-cream/30 p-6 rounded-3xl border border-soft-cream mb-8 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="추억 제목 (예: 지난 주말 캠핑)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-white px-6 py-3 rounded-full border border-soft-cream focus:outline-none"
              />
              <input
                type="text"
                placeholder="이미지 URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="bg-white px-6 py-3 rounded-full border border-soft-cream focus:outline-none"
              />
            </div>
            <button type="submit" className="w-full bg-olive text-white py-3 rounded-full font-medium">저장하기</button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        {memories.map((m) => (
          <motion.div 
            key={m.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="break-inside-avoid bg-white rounded-3xl overflow-hidden shadow-sm border border-soft-cream group"
          >
            <div className="relative overflow-hidden aspect-[4/5]">
              <img 
                src={m.image_url || `https://picsum.photos/seed/${m.id}/800/1000`} 
                alt={m.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                <div className="flex justify-between items-center w-full">
                  <p className="text-white font-serif text-lg">{m.title}</p>
                  <button 
                    onClick={() => onDelete(m.id)}
                    className="text-white/60 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4 text-center">
              <p className="text-sm text-warm-brown/40">{new Date(m.created_at).toLocaleDateString()}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const AICheerleader = ({ posts, moods }: { posts: Gratitude[], moods: Mood[] }) => {
  const [affirmation, setAffirmation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const text = await getFamilyAffirmation(posts.map(p => p.content), moods);
    setAffirmation(text);
    setLoading(false);
  };

  useEffect(() => {
    if ((posts.length > 0 || moods.length > 0) && !affirmation) {
      generate();
    }
  }, [posts, moods]);

  return (
    <section className="mb-24">
      <div className="bg-olive text-white rounded-[3rem] p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full bg-white blur-3xl" />
        </div>
        
        <Sparkles className="w-10 h-10 mx-auto mb-6 text-yellow-200" />
        <h2 className="text-3xl font-serif mb-6">가족 응원단장</h2><p className="text-sm mb-4 opacity-90">기기 내부 문구 추천 · 가족 기록은 AI 서비스로 전송하지 않습니다.</p>
        
        <div className="max-w-2xl mx-auto mb-8 min-h-[80px] flex items-center justify-center">
          {loading ? (
            <motion.div 
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-xl italic font-serif opacity-80"
            >
              따뜻한 메시지를 생각 중이에요...
            </motion.div>
          ) : (
            <p className="text-2xl font-serif italic leading-relaxed">
              {affirmation || "가족의 행복이 이곳에서 피어납니다."}
            </p>
          )}
        </div>

        <button 
          onClick={generate}
          disabled={loading}
          className="bg-white/20 hover:bg-white/30 text-white px-8 py-3 rounded-full text-sm font-medium transition-all backdrop-blur-sm"
        >
          새로운 응원 받기
        </button>
      </div>
    </section>
  );
};

const MoodTracker = ({ moods, onAdd }: { moods: Mood[], onAdd: (member: string, mood: string) => void }) => {
  const [member, setMember] = useState("");
  const moodsList = [
    { emoji: "😊", label: "행복해요" },
    { emoji: "😴", label: "피곤해요" },
    { emoji: "🤔", label: "그저 그래요" },
    { emoji: "😢", label: "슬퍼요" },
    { emoji: "🔥", label: "열정적이에요" },
  ];

  return (
    <section className="mb-16">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-purple-400 w-5 h-5" />
        <h2 className="text-2xl font-serif text-olive">오늘 우리 가족 기분은?</h2>
      </div>
      
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-soft-cream max-w-3xl mx-auto">
        <div className="flex flex-wrap gap-4 justify-center mb-8">
          {moods.map((m) => (
            <motion.div 
              key={m.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-soft-cream/50 px-4 py-2 rounded-full flex items-center gap-2"
            >
              <span className="text-xl">{m.mood}</span>
              <span className="text-sm font-medium">{m.member}</span>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col gap-6 items-center">
          <input
            type="text"
            placeholder="이름 (예: 엄마)"
            value={member}
            onChange={(e) => setMember(e.target.value)}
            className="bg-soft-cream/30 px-6 py-2 rounded-full border border-soft-cream focus:outline-none w-48 text-center"
          />
          <div className="flex gap-4">
            {moodsList.map((m) => (
              <button
                key={m.label}
                onClick={() => {
                  if (member) {
                    onAdd(member, m.emoji);
                    setMember("");
                  } else {
                    alert("이름을 먼저 입력해주세요!");
                  }
                }}
                className="text-3xl hover:scale-125 transition-transform p-2 grayscale hover:grayscale-0"
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// --- Main App ---

export default function App() {
  const [gratitudePosts, setGratitudePosts] = useState<Gratitude[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [moods, setMoods] = useState<Mood[]>([]);

  const fetchData = async () => {
    try {
      const [gRes, mRes, cRes, moodRes] = await Promise.all([
        fetch("/api/gratitude"),
        fetch("/api/memories"),
        fetch("/api/challenges"),
        fetch("/api/moods")
      ]);
      setGratitudePosts(await gRes.json());
      setMemories(await mRes.json());
      setChallenges(await cRes.json());
      setMoods(await moodRes.json());
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addGratitude = async (author: string, content: string) => {
    await fetch("/api/gratitude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, content })
    });
    fetchData();
  };

  const addMemory = async (title: string, image_url: string) => {
    await fetch("/api/memories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, image_url })
    });
    fetchData();
  };

  const addChallenge = async (task: string) => {
    await fetch("/api/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task })
    });
    fetchData();
  };

  const toggleChallenge = async (id: number, completed: boolean) => {
    await fetch("/api/challenges/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed })
    });
    fetchData();
  };

  const deleteGratitude = async (id: number) => {
    await fetch(`/api/gratitude/${id}`, { method: "DELETE" });
    fetchData();
  };

  const deleteChallenge = async (id: number) => {
    await fetch(`/api/challenges/${id}`, { method: "DELETE" });
    fetchData();
  };

  const deleteMemory = async (id: number) => {
    await fetch(`/api/memories/${id}`, { method: "DELETE" });
    fetchData();
  };

  const addMood = async (member: string, mood: string) => {
    await fetch("/api/moods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member, mood })
    });
    fetchData();
  };

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-6 pb-24">
      <Header />
      
      <main>
        <AICheerleader posts={gratitudePosts} moods={moods} />
        
        <div className="grid grid-cols-1 gap-24">
          <MoodTracker moods={moods} onAdd={addMood} />
          <GratitudeWall posts={gratitudePosts} onAdd={addGratitude} onDelete={deleteGratitude} />
          <DailyChallenge challenges={challenges} onToggle={toggleChallenge} onAdd={addChallenge} onDelete={deleteChallenge} />
          <MemoryWall memories={memories} onAdd={addMemory} onDelete={deleteMemory} />
        </div>
      </main>

      <footer className="mt-24 pt-12 border-t border-soft-cream text-center text-warm-brown/30 text-sm font-serif">
        <p>© 2024 Family Bloom. 사랑하는 가족과 함께.</p>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Sparkles, AlertCircle, Trash2 } from 'lucide-react';
import { mentorChat } from '@/lib/gemini';
import { loadMentorHistory, saveMentorHistory, loadRemoteMentorHistory, saveRemoteMentorMessage, clearRemoteMentorHistory } from '@/lib/storage';
import { useAuth } from '@/lib/auth';
import type { ChatMessage } from '@/lib/types';

function uid() { return Math.random().toString(36).slice(2, 10); }

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm Aria, your career-language coach. Ask me about grammar, workplace phrases, interview tips, or anything about working in English. How can I help today?",
  timestamp: Date.now(),
};

export default function MentorPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const h = loadMentorHistory();
    return h.length ? h : [WELCOME];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const loadedRemote = useRef(false);

  useEffect(() => {
    if (user && !loadedRemote.current) {
      loadedRemote.current = true;
      loadRemoteMentorHistory(user.id).then((remote) => {
        if (remote.length) setMessages(remote);
      });
    }
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    if (!user) saveMentorHistory(messages);
  }, [messages, user]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    if (text.length > 2000) {
      setError('Message too long. Keep it under 2000 characters.');
      return;
    }
    setInput('');
    setError('');
    const userMsg: ChatMessage = { id: uid(), role: 'user', text, timestamp: Date.now() };
    const next = [...messages, userMsg];
    setMessages(next);
    setLoading(true);
    if (user) saveRemoteMentorMessage(user.id, userMsg);
    try {
      const reply = await mentorChat(text, next.slice(0, -1));
      const aiMsg: ChatMessage = { id: uid(), role: 'assistant', text: reply, timestamp: Date.now() };
      setMessages((m) => [...m, aiMsg]);
      if (user) saveRemoteMentorMessage(user.id, aiMsg);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      setError(msg);
      setMessages((m) => m.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    if (user) clearRemoteMentorHistory(user.id);
    else saveMentorHistory([WELCOME]);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="section-kicker">Your AI coach</p>
          <h2>AI Mentor Chat</h2>
        </div>
        <button className="clear-chat" onClick={clearChat} aria-label="Clear conversation"><Trash2 size={15} /> Clear</button>
      </div>

      <div className="mentor-chat" ref={scrollRef}>
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              className={`mentor-msg ${msg.role}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {msg.role === 'assistant' && <Sparkles size={14} className="mentor-avatar" />}
              <div className="mentor-bubble">{msg.text}</div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="mentor-msg assistant">
            <Sparkles size={14} className="mentor-avatar" />
            <div className="mentor-bubble thinking"><Loader2 size={16} className="spin" /> Aria is typing…</div>
          </div>
        )}
      </div>

      {error && <div className="sim-error"><AlertCircle size={15} /> {error}</div>}

      <div className="mentor-input">
        <input
          type="text"
          placeholder="Ask Aria anything…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          disabled={loading}
          aria-label="Message Aria"
        />
        <button onClick={send} disabled={!input.trim() || loading} aria-label="Send message"><Send size={18} /></button>
      </div>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mic, Send, Loader2, AlertCircle, CheckCircle2, Type, X } from 'lucide-react';
import { getScenario, getIndustry, getIndustryProgress } from '@/lib/content';
import { transcribeAndCorrect, correctText, getNpcReply } from '@/lib/gemini';
import { useProgressContext } from '@/lib/useProgress';
import type { ConversationTurn } from '@/lib/types';
import { lazy, Suspense } from 'react';

const BadgeReveal = lazy(() => import('@/components/three/BadgeReveal'));

function uid() { return Math.random().toString(36).slice(2, 10); }

export default function SimulationRunPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const scenario = id ? getScenario(id) : undefined;
  const industry = scenario ? getIndustry(scenario.industryId) : undefined;
  const { state, setScenarioProgress, earnCredential } = useProgressContext();

  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [npcLoading, setNpcLoading] = useState(false);
  const [error, setError] = useState('');
  const [textInput, setTextInput] = useState('');
  const [showText, setShowText] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [badgeReveal, setBadgeReveal] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[] | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scenario && industry) {
      const first: ConversationTurn = {
        id: uid(), role: 'npc', text: `Hi! I'm ${scenario.role.split(' ').slice(-1)[0]}. ${scenario.setting.includes('morning') ? 'Good morning.' : 'How can I help you?'} Ready when you are.`,
        timestamp: Date.now(),
      };
      setTurns([first]);
      setCompletion(state.scenarios[scenario.id] ?? 0);
    }
    return () => { stopStream(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario?.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns, loading, npcLoading]);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      const startTime = Date.now();
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current?.push(e.data); };
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current ?? [], { type: 'audio/webm' });
        stopStream();
        // Validate audio duration and size
        const durationSec = (Date.now() - startTime) / 1000;
        if (durationSec > 120) {
          setError('Recording too long. Please keep it under 2 minutes.');
          return;
        }
        if (blob.size > 10 * 1024 * 1024) {
          setError('Recording file too large. Please try a shorter clip.');
          return;
        }
        await processAudio(blob);
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
    } catch {
      setError('Microphone access was blocked. Use the text input option instead.');
      setShowText(true);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const processAudio = async (blob: Blob) => {
    if (!scenario || !industry) return;
    setLoading(true);
    setError('');
    try {
      const result = await transcribeAndCorrect(blob, industry.name);
      const userTurn: ConversationTurn = {
        id: uid(), role: 'user', text: result.transcript || '(no speech detected)',
        corrected: result.corrected, explanation: result.explanation, timestamp: Date.now(),
      };
      setTurns((prev) => [...prev, userTurn]);
      await fetchNpcReply([...turns, userTurn]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong processing your audio.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const sendText = async () => {
    if (!textInput.trim() || !scenario || !industry || loading) return;
    const userText = textInput.trim();
    if (userText.length > 2000) {
      setError('Message too long. Keep it under 2000 characters.');
      return;
    }
    setTextInput('');
    setLoading(true);
    setError('');
    try {
      const result = await correctText(userText, industry.name);
      const userTurn: ConversationTurn = {
        id: uid(), role: 'user', text: result.transcript, corrected: result.corrected, explanation: result.explanation, timestamp: Date.now(),
      };
      setTurns((prev) => [...prev, userTurn]);
      await fetchNpcReply([...turns, userTurn]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const fetchNpcReply = async (history: ConversationTurn[]) => {
    if (!scenario) return;
    setNpcLoading(true);
    try {
      const reply = await getNpcReply(scenario, history);
      const isComplete = reply.includes('[COMPLETE]');
      const cleanReply = reply.replace('[COMPLETE]', '').trim();
      const npcTurn: ConversationTurn = { id: uid(), role: 'npc', text: cleanReply, timestamp: Date.now() };
      setTurns((prev) => [...prev, npcTurn]);

      let newPct = completion + Math.round(100 / 4);
      if (isComplete) newPct = 100;
      newPct = Math.min(newPct, 100);
      setCompletion(newPct);
      if (scenario) setScenarioProgress(scenario.id, newPct);

      if (newPct >= 100 && scenario) {
        const all = getIndustry(scenario.industryId);
        if (all) {
          const total = getIndustryProgress(all.id, { scenarios: { ...state.scenarios, [scenario.id]: newPct } });
          if (total >= 100 && !state.earnedCredentials.includes(all.id)) {
            earnCredential(all.id);
            setTimeout(() => setBadgeReveal(true), 600);
          }
        }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to get a reply.';
      setError(msg);
    } finally {
      setNpcLoading(false);
    }
  };

  if (!scenario || !industry) {
    return <div className="empty-state"><p>Scenario not found.</p><button onClick={() => navigate('/dashboard')}>Back to Dashboard</button></div>;
  }

  return (
    <>
      <div className="sim-header">
        <button className="back-btn" onClick={() => navigate(`/simulations/${industry.id}`)}><ArrowLeft size={16} /> Scenarios</button>
        <div className="sim-meta">
          <strong>{scenario.title}</strong>
          <small>As {scenario.role} • {scenario.setting}</small>
        </div>
        <div className="sim-progress-mini">
          <div className="sim-progress-ring" style={{ '--p': `${completion}%`, color: industry.accentHex } as React.CSSProperties}>
            <span>{completion}%</span>
          </div>
        </div>
      </div>

      <div className="sim-objective">
        <strong>Goal:</strong> {scenario.objective}
      </div>

      <div className="sim-chat" ref={scrollRef}>
        {turns.map((turn) => (
          <motion.div
            key={turn.id}
            className={`turn ${turn.role}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {turn.role === 'user' ? (
              <>
                <div className="turn-label">You said</div>
                <div className="turn-bubble user-raw">{turn.text}</div>
                {turn.corrected && turn.corrected !== turn.text && (
                  <div className="turn-corrected">
                    <span className="corrected-label">Better phrasing:</span>
                    <span className="corrected-text">{turn.corrected}</span>
                    {turn.explanation && <span className="corrected-explain">{turn.explanation}</span>}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="turn-label">{scenario.role}</div>
                <div className="turn-bubble npc">{turn.text}</div>
              </>
            )}
          </motion.div>
        ))}
        {(loading || npcLoading) && (
          <div className="turn npc">
            <div className="turn-bubble npc thinking"><Loader2 size={16} className="spin" /> {loading ? 'Listening and analyzing…' : 'Thinking…'}</div>
          </div>
        )}
      </div>

      {error && (
        <div className="sim-error"><AlertCircle size={15} /> {error}</div>
      )}

      <div className="sim-input-area">
        <AnimatePresence>
          {showText && (
            <motion.div className="text-input-row" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <input
                type="text"
                placeholder="Type what you want to say…"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendText()}
                aria-label="Type your response"
              />
              <button onClick={sendText} disabled={!textInput.trim() || loading} aria-label="Send"><Send size={16} /></button>
              <button onClick={() => setShowText(false)} aria-label="Close text input"><X size={16} /></button>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="sim-controls">
          <button
            className={`mic-btn ${recording ? 'recording' : ''}`}
            onClick={recording ? stopRecording : startRecording}
            disabled={loading || npcLoading}
            aria-label={recording ? 'Stop recording' : 'Start recording'}
            aria-pressed={recording}
          >
            <Mic size={24} />
            {recording && <span className="rec-pulse" />}
          </button>
          <button className="text-toggle" onClick={() => setShowText(!showText)} aria-label="Type instead">
            <Type size={18} /> Type
          </button>
        </div>
        <p className="sim-hint">{recording ? 'Tap to stop recording' : 'Tap the mic to speak, or type your reply'}</p>
      </div>

      <AnimatePresence>
        {badgeReveal && (
          <motion.div className="badge-reveal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="badge-reveal-panel"
              initial={{ scale: 0.7, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <div className="badge-3d-stage">
                <Suspense fallback={<div className="badge-fallback" />}>
                  <BadgeReveal color={industry.accentHex} accent="#fbbf24" mobile={window.innerWidth < 640} />
                </Suspense>
              </div>
              <h2>Credential Earned!</h2>
              <p>You completed the {industry.name} pathway.</p>
              <button onClick={() => setBadgeReveal(false)}><CheckCircle2 size={16} /> Continue</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

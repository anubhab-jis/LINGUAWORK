import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, Check, RotateCcw, BookOpen } from 'lucide-react';
import { industries, vocabDecks, getIndustry } from '@/lib/content';
import { useProgressContext } from '@/lib/useProgress';
import type { VocabCard, IndustryId } from '@/lib/types';

export default function VocabularyPage() {
  const { industry } = useParams<{ industry: string }>();
  const navigate = useNavigate();

  if (!industry) return <VocabPicker />;
  const ind = getIndustry(industry);
  if (!ind) return <VocabPicker />;
  return <VocabTrainer industryId={ind.id} industryName={ind.name} accent={ind.accentHex} onBack={() => navigate('/vocabulary')} />;
}

function VocabPicker() {
  const navigate = useNavigate();
  return (
    <>
      <div className="page-header">
        <div>
          <p className="section-kicker">Spaced repetition</p>
          <h2>Vocabulary Trainer</h2>
        </div>
      </div>
      <div className="industry-grid">
        {industries.map((ind, i) => (
          <motion.button
            key={ind.id}
            className="picker-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(`/vocabulary/${ind.id}`)}
          >
            <img src={ind.image} alt="" />
            <strong>{ind.name}</strong>
            <span className="picker-pct" style={{ color: ind.accentHex }}>{vocabDecks[ind.id].length} terms</span>
          </motion.button>
        ))}
      </div>
    </>
  );
}

function VocabTrainer({ industryId, industryName, accent, onBack }: { industryId: IndustryId; industryName: string; accent: string; onBack: () => void }) {
  const deck = vocabDecks[industryId];
  const { recordVocab } = useProgressContext();
  const [queue, setQueue] = useState<VocabCard[]>(deck);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [done, setDone] = useState(false);

  const card = queue[index];

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };

  const answer = (knew: boolean) => {
    if (knew) {
      setKnownCount((c) => c + 1);
    } else {
      setQueue((q) => [...q, card]);
    }
    setFlipped(false);
    if (index + 1 < queue.length) {
      setIndex((i) => i + 1);
    } else {
      setDone(true);
      recordVocab(industryId, knownCount + (knew ? 1 : 0), deck.length);
    }
  };

  const restart = () => {
    setQueue(deck);
    setIndex(0);
    setFlipped(false);
    setKnownCount(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="vocab-done">
        <button className="back-btn" onClick={onBack}><ArrowLeft size={16} /> Back</button>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Check size={48} style={{ color: accent }} />
          <h2>Review complete!</h2>
          <p>You knew {knownCount} of {deck.length} {industryName} terms.</p>
          <button onClick={restart}><RotateCcw size={16} /> Review again</button>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <button className="back-btn" onClick={onBack}><ArrowLeft size={16} /> Industries</button>
      <div className="page-header">
        <div>
          <p className="section-kicker">{industryName}</p>
          <h2>Vocabulary Trainer</h2>
        </div>
        <div className="page-progress"><BookOpen size={15} style={{ color: accent }} /> {index + 1} / {queue.length}</div>
      </div>

      <div className="flashcard-stage">
        <AnimatePresence mode="wait">
          <motion.div
            key={card.id + String(flipped)}
            className={`flashcard ${flipped ? 'flipped' : ''}`}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            onClick={() => setFlipped(!flipped)}
          >
            {!flipped ? (
              <div className="flashcard-front">
                <span className="flashcard-hint">Tap to reveal</span>
                <h3>{card.term}</h3>
                <button className="speak-btn" onClick={(e) => { e.stopPropagation(); speak(card.term); }} aria-label={`Pronounce ${card.term}`}>
                  <Volume2 size={18} />
                </button>
              </div>
            ) : (
              <div className="flashcard-back">
                <h3>{card.term}</h3>
                <p className="flashcard-def">{card.definition}</p>
                <p className="flashcard-example">"{card.example}"</p>
                <button className="speak-btn back" onClick={(e) => { e.stopPropagation(); speak(`${card.term}. ${card.definition}. ${card.example}`); }} aria-label="Pronounce full card">
                  <Volume2 size={16} /> Hear it
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {flipped && (
        <motion.div className="vocab-actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <button className="vocab-btn miss" onClick={() => answer(false)}><RotateCcw size={16} /> Didn't know it</button>
          <button className="vocab-btn knew" onClick={() => answer(true)} style={{ background: accent }}><Check size={16} /> I knew it</button>
        </motion.div>
      )}
    </>
  );
}

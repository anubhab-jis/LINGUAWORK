import { useState } from 'react';
import { KeyRound, X, Check, AlertCircle } from 'lucide-react';
import { hasApiKey } from '@/lib/gemini';
import { loadSettings, saveSettings } from '@/lib/storage';

export function useApiKeyModal() {
  const [open, setOpen] = useState(false);
  return { open, setOpen };
}

export function needsApiKey(): boolean {
  return !hasApiKey();
}

export default function ApiKeyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [value, setValue] = useState(loadSettings().geminiApiKey ?? '');
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleSave = () => {
    saveSettings({ ...loadSettings(), geminiApiKey: value.trim() });
    setSaved(true);
    window.setTimeout(() => {
      setSaved(false);
      onClose();
    }, 900);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <div className="modal-icon"><KeyRound size={24} /></div>
        <h2>Connect your AI coach</h2>
        <p>
          To power simulations and the AI Mentor, LinguaWork uses the Gemini API.
          Paste your free key from <strong>Google AI Studio</strong>. It is stored only in your browser.
        </p>
        <input
          type="password"
          placeholder="AIza..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Gemini API key"
        />
        <div className="modal-hint">
          <AlertCircle size={13} /> No key yet? Get one free at aistudio.google.com
        </div>
        <button className="modal-save" onClick={handleSave} disabled={!value.trim()}>
          {saved ? <><Check size={16} /> Saved</> : 'Save key'}
        </button>
      </div>
    </div>
  );
}

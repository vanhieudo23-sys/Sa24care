import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic, MicOff, Volume2, ArrowLeftRight, Copy, Trash2,
  Check, Languages, RefreshCw
} from 'lucide-react';
import './Translator.css';

/* ── Web Speech API types ── */
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}
interface SpeechRecognitionError extends Event {
  error: string;
  message: string;
}
interface SpeechRecognitionConstructor {
  new(): SpeechRecognitionInstance;
}
interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionError) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

interface LangInfo {
  code: string;
  speechCode: string;
  label: string;
  voiceLabel: string;
}

const LANGUAGES: LangInfo[] = [
  { code: 'fr', speechCode: 'fr-FR', label: 'Français', voiceLabel: 'French' },
  { code: 'de', speechCode: 'de-DE', label: 'Deutsch', voiceLabel: 'German' },
  { code: 'en', speechCode: 'en-US', label: 'English', voiceLabel: 'English' },
  { code: 'es', speechCode: 'es-ES', label: 'Español', voiceLabel: 'Spanish' },
  { code: 'it', speechCode: 'it-IT', label: 'Italiano', voiceLabel: 'Italian' },
  { code: 'pt', speechCode: 'pt-PT', label: 'Português', voiceLabel: 'Portuguese' },
  { code: 'uk', speechCode: 'uk-UA', label: 'Українська', voiceLabel: 'Ukrainian' },
];

function getLang(code: string): LangInfo {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}

/* ── Check browser support ── */
function supportsSpeechRecognition(): boolean {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}
function supportsSpeechSynthesis(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const TRANSLATE_API = 'https://api.mymemory.translated.net/get';

interface TranslatorProps {
  embedded?: boolean;
}

const Translator: React.FC<TranslatorProps> = ({ embedded = false }) => {
  const [sourceLang, setSourceLang] = useState('fr');
  const [targetLang, setTargetLang] = useState('en');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [conversationMode, setConversationMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fullTextRef = useRef('');

  const tgt = getLang(targetLang);
  const src = getLang(sourceLang);

  /* ── Init ── */
  useEffect(() => {
    if (supportsSpeechSynthesis()) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  /* ── Auto-translate when source text changes ── */
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!sourceText.trim()) {
      setTranslatedText('');
      return;
    }
    debounceRef.current = setTimeout(() => {
      translateText(sourceText, sourceLang, targetLang);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sourceText, sourceLang, targetLang]);

  /* ── Translate ── */
  const translateText = useCallback(async (text: string, from: string, to: string) => {
    if (!text.trim() || from === to) {
      setTranslatedText(text);
      return;
    }
    setIsTranslating(true);
    setError('');
    try {
      const resp = await fetch(`${TRANSLATE_API}?q=${encodeURIComponent(text)}&langpair=${from}|${to}`);
      const data = await resp.json();
      if (data.responseStatus === 200 || data.responseStatus === '200') {
        const result = data.responseData.translatedText;
        setTranslatedText(result);
        if (autoSpeak && conversationMode) {
          speakText(result, to);
        }
      } else {
        setTranslatedText(text);
      }
    } catch {
      setError('Erreur de traduction. Vérifiez votre connexion.');
    } finally {
      setIsTranslating(false);
    }
  }, [autoSpeak, conversationMode]);

  /* ── Speech Recognition ── */
  const startListening = useCallback(() => {
    if (!supportsSpeechRecognition()) {
      setError('Reconnaissance vocale non supportée par ce navigateur. Utilisez Chrome ou Edge.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition!;
    const recognition = new SR();
    recognition.continuous = conversationMode;
    recognition.interimResults = true;
    recognition.lang = src.speechCode;

    fullTextRef.current = sourceText;

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + ' ';
        } else {
          interim += transcript;
        }
      }
      if (final) {
        fullTextRef.current += final;
        setSourceText(fullTextRef.current);
        setInterimText('');
      } else {
        setInterimText(interim);
      }
    };

    recognition.onerror = (event: SpeechRecognitionError) => {
      if (event.error === 'no-speech') return;
      if (event.error === 'aborted') return;
      setError(`Erreur micro: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (conversationMode && isListening) {
        setTimeout(() => {
          if (recognitionRef.current === null) return;
          try { recognition.start(); } catch { /* ignore */ }
        }, 300);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setError('Impossible de démarrer le micro.');
    }
  }, [sourceLang, sourceText, conversationMode, isListening, src.speechCode]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimText('');
  }, []);

  /* ── Text to Speech ── */
  const speakText = useCallback((text: string, langCode: string) => {
    if (!synthRef.current || !text.trim()) return;
    synthRef.current.cancel();

    const lang = getLang(langCode);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang.speechCode;
    utterance.rate = 0.95;
    utterance.pitch = 1;

    const voices = synthRef.current.getVoices();
    const preferred = voices.find(v =>
      v.lang.startsWith(lang.speechCode.split('-')[0]) && v.name.includes('Google')
    ) || voices.find(v =>
      v.lang.startsWith(lang.speechCode.split('-')[0])
    ) || voices.find(v =>
      v.lang === lang.speechCode
    );

    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  }, []);

  /* ── Ensure voices are loaded ── */
  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.getVoices();
      const handleVoicesChanged = () => { /* voices ready */ };
      synthRef.current.addEventListener('voiceschanged', handleVoicesChanged);
      return () => synthRef.current?.removeEventListener('voiceschanged', handleVoicesChanged);
    }
  }, []);

  const speakSource = () => speakText(sourceText, sourceLang);
  const speakTarget = () => speakText(translatedText, targetLang);

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const clearAll = () => {
    setSourceText('');
    setTranslatedText('');
    setInterimText('');
    setError('');
    fullTextRef.current = '';
  };

  const copyToClipboard = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Impossible de copier.');
    }
  };

  const toggleConversation = () => {
    if (conversationMode) {
      stopListening();
    }
    setConversationMode(prev => !prev);
  };

  const displayText = sourceText + (isListening && interimText ? interimText : '');
  const isSrcSpeaking = isSpeaking;

  return (
    <div className={`translator-widget ${embedded ? 'translator-embedded' : ''}`}>
      {/* Language selectors */}
      <div className="tr-lang-bar">
        <select
          className="tr-lang-select"
          value={sourceLang}
          onChange={e => { setSourceLang(e.target.value); }}
        >
          {LANGUAGES.map(l => (
            <option key={`src-${l.code}`} value={l.code}>{l.label}</option>
          ))}
        </select>

        <button
          className="tr-swap-btn"
          onClick={swapLanguages}
          title="Inverser les langues"
        >
          <ArrowLeftRight size={18} />
        </button>

        <select
          className="tr-lang-select"
          value={targetLang}
          onChange={e => { setTargetLang(e.target.value); }}
        >
          {LANGUAGES.map(l => (
            <option key={`tgt-${l.code}`} value={l.code}>{l.label}</option>
          ))}
        </select>
      </div>

      {/* Source text area */}
      <div className="tr-text-panel tr-source-panel">
        <div className="tr-panel-header">
          <span className="tr-panel-lang">{src.label}</span>
          <div className="tr-panel-actions">
            <button
              className={`tr-mic-btn ${isListening ? 'listening' : ''}`}
              onClick={isListening ? stopListening : startListening}
              title={isListening ? 'Arrêter' : 'Parler'}
              disabled={!supportsSpeechRecognition()}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              {isListening && <span className="tr-pulse" />}
            </button>
            <button
              className="tr-speak-btn"
              onClick={speakSource}
              disabled={!sourceText.trim() || isSrcSpeaking}
              title="Écouter"
            >
              <Volume2 size={16} />
            </button>
          </div>
        </div>
        <textarea
          className="tr-textarea"
          value={displayText}
          onChange={e => { setSourceText(e.target.value); fullTextRef.current = e.target.value; }}
          placeholder={`Écrivez ou parlez en ${src.label.toLowerCase()}...`}
          rows={4}
        />
        {isListening && (
          <div className="tr-listening-indicator">
            <span className="tr-dot" />
            Écoute en cours{conversationMode ? ' (continu)' : ''}...
          </div>
        )}
      </div>

      {/* Translation status */}
      {isTranslating && (
        <div className="tr-translating">
          <RefreshCw size={14} className="tr-spin" />
          Traduction en cours...
        </div>
      )}

      {/* Translated text area */}
      <div className="tr-text-panel tr-target-panel">
        <div className="tr-panel-header">
          <span className="tr-panel-lang">{tgt.label}</span>
          <div className="tr-panel-actions">
            <button
              className="tr-speak-btn"
              onClick={speakTarget}
              disabled={!translatedText.trim() || isSrcSpeaking}
              title="Écouter la traduction"
            >
              <Volume2 size={16} />
            </button>
            <button
              className="tr-copy-btn"
              onClick={copyToClipboard}
              disabled={!translatedText.trim()}
              title="Copier"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>
        </div>
        <textarea
          className="tr-textarea tr-translated"
          value={translatedText}
          readOnly
          placeholder={`Traduction en ${tgt.label.toLowerCase()}...`}
          rows={4}
        />
      </div>

      {/* Bottom controls */}
      <div className="tr-controls">
        <label className="tr-toggle">
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={e => setAutoSpeak(e.target.checked)}
          />
          <span>Lecture auto</span>
        </label>

        <label className="tr-toggle">
          <input
            type="checkbox"
            checked={conversationMode}
            onChange={toggleConversation}
          />
          <span>Mode conversation</span>
        </label>

        <button
          className="tr-clear-btn"
          onClick={clearAll}
          disabled={!sourceText && !translatedText}
        >
          <Trash2 size={14} />
          Effacer
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="tr-error">{error}</div>
      )}

      {/* Browser support note */}
      {!supportsSpeechRecognition() && (
        <div className="tr-notice">
          <Languages size={14} />
          Utilisez Chrome ou Edge pour la reconnaissance vocale. La saisie au clavier et la traduction restent disponibles.
        </div>
      )}
    </div>
  );
};

export default Translator;

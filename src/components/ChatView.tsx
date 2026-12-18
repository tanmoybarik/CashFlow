import React, { useEffect, useRef, useState } from 'react';
import {
  Info,
  Mic,
  MicOff,
  Send,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChatMessage } from '../types/finance';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => string;
  onClearChat: () => void;
  onNotify: (msg: string) => void;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
}

const QUICK_PROMPTS = [
  'Received 25000 salary in HDFC',
  'Spent 1200 on dining using HDFC credit card',
  'Transfer 5000 from HDFC to SBI',
  'Transfer 3000 from SBI to HDFC Regalia card',
  'Spent 450 on groceries from Wallet Cash',
  'ক্রেডিট কার্ডে ৫০০ টাকা খরচ হয়েছে',
  'What is my credit card bill?',
];

function renderFormattedLine(line: string): React.ReactNode {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  onClearChat,
  onNotify,
}) => {
  const [input, setInput] = useState('');
  const [voiceLang, setVoiceLang] = useState<'en-IN' | 'bn-IN'>('en-IN');
  const [autoSend, setAutoSend] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakText = (text: string) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/\*\*/g, '').replace(/[•✅]/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = /[\u0980-\u09FF]/.test(clean) ? 'bn-IN' : voiceLang;
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  const submitText = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const reply = onSendMessage(trimmed);
    setInput('');
    speakText(reply);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitText(input);
  };

  const toggleTTS = () => {
    const next = !ttsEnabled;
    setTtsEnabled(next);
    if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onNotify(next ? 'Read Aloud enabled' : 'Read Aloud muted');
  };

  const toggleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(
        'Voice input is not supported in this browser. Use Chrome, Edge, or Android Chrome, or type your message below.'
      );
      return;
    }

    setVoiceNotice(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      setInterimText('');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = voiceLang;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => setIsListening(true);
    rec.onend = () => {
      setIsListening(false);
      setInterimText('');
    };
    rec.onerror = (ev) => {
      setIsListening(false);
      setInterimText('');
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setVoiceNotice(
          'Microphone permission was denied. Enable mic access in browser settings or type below.'
        );
      } else {
        onNotify('Could not capture voice. Please try again.');
      }
    };
    rec.onresult = (ev) => {
      let interim = '';
      let finalStr = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const transcript = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalStr += transcript;
        else interim += transcript;
      }
      setInterimText(interim);
      if (finalStr.trim()) {
        setInterimText('');
        if (autoSend) {
          submitText(finalStr);
        } else {
          setInput(finalStr.trim());
        }
      }
    };

    recognitionRef.current = rec;
    rec.start();
  };

  return (
    <div className="bg-white dark:bg-[#111622] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-13rem)] md:h-[calc(100vh-10rem)] min-h-[460px]">
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Smart Voice & Expense Assistant
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Log income, expenses, or transfers across any bank, card, or wallet
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTTS}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
              ttsEnabled
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {ttsEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{ttsEnabled ? 'Read Aloud: On' : 'Read Aloud: Off'}</span>
          </button>

          <button
            type="button"
            onClick={onClearChat}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500"
            title="Clear chat history"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-[#0A0D14]">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed space-y-1 ${
                  isUser
                    ? 'text-white rounded-br-xs'
                    : 'bg-white dark:bg-[#141B29] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-xs'
                }`}
                style={
                  isUser ? { backgroundColor: 'var(--pro-accent)' } : undefined
                }
              >
                {msg.text.split('\n').map((line, idx) => (
                  <p key={idx}>{renderFormattedLine(line)}</p>
                ))}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Quick Suggestions */}
      <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] flex items-center gap-2 overflow-x-auto no-scrollbar">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => submitText(prompt)}
            className="min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-500 whitespace-nowrap shrink-0 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Controls & Input */}
      <div className="p-3 bg-white dark:bg-[#111622] border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 mr-1">
              Voice:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#0A0D14] p-0.5">
              {(['en-IN', 'bn-IN'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setVoiceLang(lang);
                    onNotify(
                      `Voice language set to ${lang === 'bn-IN' ? 'Bengali (bn-IN)' : 'English (en-IN)'}`
                    );
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    voiceLang === lang
                      ? 'bg-white dark:bg-[#1B2335] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 ml-2 text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSend}
                onChange={(e) => setAutoSend(e.target.checked)}
                className="rounded border-slate-300 accent-emerald-500"
              />
              <span>Auto-send</span>
            </label>
          </div>
          {isListening && (
            <span className="text-rose-500 font-semibold">
              Listening ({voiceLang})...
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or speak in English, বাংলা, or Banglish..."
            className="flex-1 min-h-[44px] text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 px-3.5 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors shrink-0 ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 dark:bg-[#182032] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#222D45]'
            }`}
            title={isListening ? 'Stop voice input' : 'Start voice input'}
          >
            {isListening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
            style={{ backgroundColor: 'var(--pro-accent)' }}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>

        {interimText && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded-lg px-3 py-1.5 italic">
            Listening: &ldquo;{interimText}&rdquo;
          </p>
        )}

        {voiceNotice && (
          <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>{voiceNotice}</span>
          </p>
        )}
      </div>
    </div>
  );
};

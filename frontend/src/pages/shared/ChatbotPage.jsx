import { useState } from 'react';
import { Bot, Send, ShieldCheck } from 'lucide-react';
import api from '../../services/api';

const SUGGESTIONS = [
  'Ch7al b9a lia d lma f bassin?',
  'Wach n9der nch3el EV1?',
  'Ch3el lia pompe.',
  'Quelles sont les alertes techniques actives ?',
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Salam ! Ana Mosa3id AquaSouss (مساعد أكواسوس). Swelni b Darija wla b Français 3la l-bassin, l-pompe, les secteurs wla les alertes.',
      mode: 'SYSTEM',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendText = async (text) => {
    const clean = text.trim();
    if (!clean || sending) return;
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setSending(true);
    try {
      const { data } = await api.post('/chatbot/message', { message: clean });
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply, mode: data.mode }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: "Erreur de communication avec l'assistant.", mode: 'ERROR' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mosa3id AquaSouss — مساعد أكواسوس</h1>
          <p className="text-sm text-slate-500">
            Assistant conversationnel en lecture seule (Darija &amp; Français). Ne contrôle jamais les équipements.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          <ShieldCheck className="h-3.5 w-3.5" /> Lecture seule
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendText(s)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="card flex h-[430px] flex-col justify-between p-0">
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-brand-700">
                    <Bot className="h-3.5 w-3.5" /> Mosa3id {m.mode === 'DEMO_LOCAL' ? '(Mode démo local)' : ''}
                  </div>
                )}
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendText(input);
          }}
          className="flex gap-2 border-t border-slate-200 p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Kteb sou2alek b Darija wla Français..."
            className="input-field flex-1"
          />
          <button type="submit" disabled={sending} className="btn-primary">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

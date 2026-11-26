import { useEffect, useRef, useState } from 'react';
import { Bot, Send } from 'lucide-react';
import type {
  AirQualityReading,
  ChatMessage,
  RecreationalSpace,
} from '../types/greenair';
import { askAssistantApi } from '../services/apiClient';

interface AssistantPanelProps {
  selectedSpace: RecreationalSpace | null;
  airQuality: AirQualityReading | null;
}

const SUGGESTED_QUESTIONS = [
  '¿Qué parques registrados tienen senderos accesibles?',
  '¿Qué significa el indicador de calidad del aire mostrado?',
  '¿Qué actividades recomiendas ahora según el aire del parque seleccionado?',
];

function formatPlainAssistantText(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^\*\s+/gm, '- ');
}

export function AssistantPanel({
  selectedSpace,
  airQuality,
}: AssistantPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages.length, loading, error]);

  async function submitQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) {
      return;
    }

    const userMsg: ChatMessage = {
      id: `${Date.now()}-u`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('es-PY', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const response = await askAssistantApi({
        question: trimmed,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
        selectedSpaceId: selectedSpace?.id || null,
        airQuality,
      });

      const assistantMsg: ChatMessage = {
        id: `${Date.now()}-a`,
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toLocaleTimeString('es-PY', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages([...nextHistory, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo obtener respuesta del asistente.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="asistente-ia"
      aria-label="Asistente inteligente con Gemini"
      className="scroll-mt-20 bg-white border border-[#e2e8e5] rounded-xl flex flex-col overflow-hidden"
    >
      <div className="px-4 py-3 bg-[#fbfdfc] border-b border-[#e2e8e5] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-[#156144]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#0f1f18]">
            Asistente inteligente GreenAir
          </h2>
        </div>
        <span className="text-xs text-[#54685e]">
          Contexto: {selectedSpace ? selectedSpace.name : 'Catálogo general'}
        </span>
      </div>

      <div
        ref={feedRef}
        className="p-4 space-y-3 max-h-[340px] min-h-[200px] overflow-y-auto bg-[#fbfdfc]"
      >
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-xs text-[#4a5d54] leading-relaxed">
              Consulta sobre accesibilidad, actividades o interpretación de la calidad del aire actual. El asistente utiliza en vivo los parques registrados y la última medición ambiental.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => submitQuestion(q)}
                  disabled={loading}
                  className="text-left px-3 py-1.5 text-xs font-medium text-[#156144] bg-[#eef6f2] hover:bg-[#dceee5] border border-[#cde3d7] rounded-lg transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#156144] text-white'
                  : 'bg-white border border-[#e2e8e5] text-[#0f1f18]'
              }`}
            >
              {msg.role === 'assistant'
                ? formatPlainAssistantText(msg.content)
                : msg.content}
            </div>
            <span className="mt-1 text-[11px] font-mono tabular-nums text-[#6b7e74]">
              {msg.role === 'user' ? 'Tú' : 'Gemini'} · {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="text-xs text-[#4a5d54] italic">
            Analizando catálogo y telemetría con Gemini...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-xs text-[#991b1b]"
          >
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(input);
        }}
        className="p-3 border-t border-[#e2e8e5] bg-white flex items-center gap-2"
      >
        <label htmlFor="assistant-question" className="sr-only">
          Escribe tu pregunta para el asistente
        </label>
        <input
          id="assistant-question"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pregunta sobre senderos accesibles o calidad del aire..."
          disabled={loading}
          className="flex-1 h-10 px-3 text-sm bg-[#f7f9f8] border border-[#dce4e0] rounded-lg text-[#0f1f18] placeholder:text-[#7c8e85] focus:outline-none focus:border-[#156144] focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Enviar pregunta al asistente"
          className="h-10 px-4 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-white bg-[#156144] hover:bg-[#114e36] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Enviar</span>
        </button>
      </form>
    </section>
  );
}

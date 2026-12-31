import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Lang, Product } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface ChatWidgetProps {
  lang: Lang;
  products: Product[];
  onOpenProduct: (product: Product) => void;
}

function renderInlineFormatted(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-light-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={`${keyPrefix}-${i}`} className="italic opacity-90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

function renderChatText(text: string, isUser: boolean) {
  if (isUser) return text;
  const lines = text.split('\n');
  const nodes: Array<{ type: 'p' | 'li'; content: string; key: string }> = [];

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
      nodes.push({ type: 'li', content: trimmed.slice(2).trim(), key: `l-${idx}` });
    } else {
      nodes.push({ type: 'p', content: trimmed, key: `p-${idx}` });
    }
  });

  if (nodes.length === 0) return text;

  return (
    <div className="flex flex-col gap-1.5">
      {nodes.map((node) =>
        node.type === 'li' ? (
          <div key={node.key} className="flex items-start gap-2 pl-0.5">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0" />
            <span className="leading-relaxed">{renderInlineFormatted(node.content, node.key)}</span>
          </div>
        ) : (
          <p key={node.key} className="leading-relaxed">
            {renderInlineFormatted(node.content, node.key)}
          </p>
        )
      )}
    </div>
  );
}

function getWelcomeMessage(lang: Lang): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    text:
      lang === 'bn'
        ? 'আসসালামু আলাইকুম! আমি Smart Gadget BD-এর শপিং অ্যাসিস্ট্যান্ট। বাজেট অনুযায়ী গ্যাজেট খোঁজা, দাম, ওয়ারেন্টি বা ডেলিভারি সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।'
        : 'Hello! I am the Smart Gadget BD shopping assistant. Ask me about gadgets by budget, specs, warranty, or delivery charges.',
  };
}

export function ChatWidget({ lang, products, onOpenProduct }: ChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [getWelcomeMessage(lang)]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome' ? [getWelcomeMessage(lang)] : prev
    );
  }, [lang]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open, messages, sending]);

  const quickPrompts = useMemo(
    () =>
      lang === 'bn'
        ? [
            '২,০০০ টাকার নিচে সেরা ইয়ারবাডস কোনটি?',
            'ডেলিভারি চার্জ ও সময় কত?',
            'বাজেটের মধ্যে সেরা স্মার্টওয়াচ দেখাও',
          ]
        : [
            'Best earbuds under ৳2,000?',
            'Delivery charge & time?',
            'Best smartwatch under ৳3,000',
          ],
    [lang]
  );

  const findMentionedProducts = (text: string): Product[] => {
    const lower = text.toLowerCase();
    return products
      .filter((p) => p.name.length >= 4 && lower.includes(p.name.toLowerCase()))
      .slice(0, 3);
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const apiHistory = nextMessages
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: apiHistory,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            isError: true,
            text:
              data.error ||
              (lang === 'bn'
                ? 'দুঃখিত, এই মুহূর্তে উত্তর দেওয়া যাচ্ছে না। আবার চেষ্টা করুন।'
                : 'Sorry, could not respond right now. Please try again.'),
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text:
            lang === 'bn'
              ? 'সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে পরে চেষ্টা করুন।'
              : 'Could not reach the chat service. Please try again shortly.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([getWelcomeMessage(lang)]);
    setInput('');
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          role="dialog"
          aria-label={lang === 'bn' ? 'Smart Gadget BD চ্যাটবট' : 'Smart Gadget BD Chatbot'}
          className="animate-drawer-in w-[calc(100vw-2rem)] sm:w-96 h-[500px] max-h-[72vh] rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-light-primary text-light-on-primary px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-title text-title-md leading-tight truncate">
                  {lang === 'bn' ? 'স্মার্ট অ্যাসিস্ট্যান্ট' : 'Smart Assistant'}
                </h2>
                <p className="font-body text-label-sm opacity-80 truncate">
                  {lang === 'bn' ? 'Smart Gadget BD সাপোর্ট' : 'Smart Gadget BD Support'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                aria-label={lang === 'bn' ? 'নতুন চ্যাট' : 'Reset chat'}
                className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={lang === 'bn' ? 'চ্যাট বন্ধ করুন' : 'Close chat'}
                className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-light-surface">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const mentioned =
                !isUser && !msg.isError && msg.id !== 'welcome'
                  ? findMentionedProducts(msg.text)
                  : [];

              return (
                <div
                  key={msg.id}
                  className={`animate-slide-up flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-body-md whitespace-pre-wrap break-words ${
                      isUser
                        ? 'bg-light-primary text-light-on-primary rounded-br-sm'
                        : msg.isError
                          ? 'bg-light-error-container text-light-error border border-light-error/30 rounded-bl-sm'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-bl-sm'
                    }`}
                  >
                    {renderChatText(msg.text, isUser)}
                  </div>
                  {mentioned.length > 0 && (
                    <div className="flex flex-col gap-1 w-full max-w-[85%]">
                      {mentioned.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            onOpenProduct(prod);
                            setOpen(false);
                          }}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy text-left transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-title text-label-md text-light-on-surface truncate">
                              {prod.name}
                            </p>
                            <p className="font-label text-label-sm text-light-primary tabular-nums">
                              {formatCurrency(prod.price, lang)}
                            </p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy font-label text-label-sm text-light-primary transition-colors cursor-pointer text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="animate-slide-up flex items-start">
                <div
                  aria-label={lang === 'bn' ? 'উত্তর লিখছে' : 'Typing'}
                  className="px-4 py-3 rounded-2xl rounded-bl-sm bg-light-surface-container-lowest border border-light-outline-variant inline-flex items-center gap-1.5"
                >
                  <span className="typing-dot w-2 h-2 rounded-full bg-light-primary" />
                  <span className="typing-dot w-2 h-2 rounded-full bg-brand-orange" />
                  <span className="typing-dot w-2 h-2 rounded-full bg-light-primary" />
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              maxLength={1000}
              placeholder={
                lang === 'bn' ? 'আপনার প্রশ্ন লিখুন...' : 'Type your question...'
              }
              aria-label={lang === 'bn' ? 'চ্যাট মেসেজ লিখুন' : 'Type a chat message'}
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={lang === 'bn' ? 'পাঠান' : 'Send message'}
              className="w-9 h-9 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button with Subtle Breathing Ring */}
      <div className="relative inline-flex">
        {!open && (
          <span
            aria-hidden="true"
            className="animate-pulse-ring absolute inset-0 rounded-full bg-brand-orange/40 pointer-events-none"
          />
        )}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={lang === 'bn' ? 'চ্যাট অ্যাসিস্ট্যান্ট খুলুন' : 'Open chat assistant'}
          className="btn-shimmer relative inline-flex items-center gap-2 h-12 md:h-13 px-4 md:px-5 rounded-full bg-light-primary text-light-on-primary shadow-xl border-2 border-white hover:bg-light-primary-container transition-transform duration-200 hover:scale-105 cursor-pointer"
        >
          {open ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <MessageCircle className="w-5 h-5 text-brand-orange" aria-hidden="true" />
          )}
          <span className="font-label text-label-lg whitespace-nowrap">
            {open
              ? lang === 'bn'
                ? 'বন্ধ করুন'
                : 'Close'
              : lang === 'bn'
                ? 'চ্যাট করুন'
                : 'Chat'}
          </span>
        </button>
      </div>
    </div>
  );
}

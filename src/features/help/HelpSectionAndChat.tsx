"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, RotateCcw, Send, Sprout, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

interface ChatLink {
  label: string;
  href: string;
}

interface ChatMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  links?: ChatLink[];
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    sender: "assistant",
    text: "স্বাগতম! আপনার গাছের যত্ন, পণ্য নির্বাচন বা অর্ডার নিয়ে প্রশ্ন থাকলে নিচে লিখুন অথবা বিষয় বেছে নিন।",
  },
];

const QUICK_INTENTS = [
  {
    intent: "plant_care",
    label: "গাছের যত্ন",
    placeholder: "যেমন: লেবু গাছের পাতা হলুদ হচ্ছে...",
    assistantPrompt:
      "অবশ্যই! আপনার কোন গাছ এবং পাতায় বা গাছে কী ধরনের সমস্যা দেখছেন (যেমন পাতা হলুদ হওয়া, পোকা বা দাগ)? চাইলে পাতার ছবি স্ক্যানও করতে পারেন।",
    links: [{ label: "ছবি দিয়ে দেখুন", href: "/#plant-check" }],
  },
  {
    intent: "product_selection",
    label: "পণ্য নির্বাচন",
    placeholder: "যেমন: টমেটো গাছের জন্য টব ও সার...",
    assistantPrompt:
      "আপনি কোন গাছের জন্য বা কী কাজের জন্য পণ্য খুঁজছেন? টব, মাটি, সার বা বাগানের টুলস—কোনটা দরকার বললে আমি সঠিক পণ্য ও দাম বলে দিচ্ছি।",
    links: [{ label: "সব পণ্য দেখুন", href: "/shop" }],
  },
  {
    intent: "order_help",
    label: "অর্ডার সহায়তা",
    placeholder: "অর্ডার নম্বর (যেমন KS-...) বা প্রশ্ন লিখুন...",
    assistantPrompt:
      "অর্ডার বা ডেলিভারি নিয়ে কী জানতে চান? আপনার অর্ডার নম্বর (যেমন KS-...) দিলে আমি এখনই অবস্থা জানিয়ে দেব, অথবা ট্র্যাকিং পেজ থেকে দেখতে পারেন।",
    links: [{ label: "অর্ডার ট্র্যাক করুন", href: "/track-order" }],
  },
] as const;

type ChatIntent = (typeof QUICK_INTENTS)[number]["intent"] | "general";

/**
 * Closed-by-default floating support chat launcher and live Smart Chat drawer.
 */
export function HelpSectionAndChat() {
  const pathname = usePathname();
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [activeIntent, setActiveIntent] = useState<ChatIntent>("general");
  const [sessionToken, setSessionToken] = useState<string | undefined>(undefined);
  const [isSending, setIsSending] = useState(false);

  const drawerTitleId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const messageSeqRef = useRef(1);

  useEffect(() => {
    if (!chatOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setChatOpen(false);
        launcherRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [chatOpen]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  async function sendChatMessage(text: string, intent?: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessage = {
      id: `user-${messageSeqRef.current++}`,
      sender: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setDraft("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          intent,
          sessionToken,
          history: messages.slice(-8).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      const data = (await response.json()) as {
        sessionToken?: string;
        reply?: string;
        links?: ChatLink[];
      };

      if (data.sessionToken) {
        setSessionToken(data.sessionToken);
      }

      const replyMessage: ChatMessage = {
        id: `assistant-${messageSeqRef.current++}`,
        sender: "assistant",
        text:
          data.reply ??
          "আপনার প্রশ্নটি গ্রহণ করা হয়েছে। আরও জানতে আমাদের কৃষি গাইড বা সহায়তা পাতা দেখুন।",
        links: Array.isArray(data.links) ? data.links : undefined,
      };

      setMessages((prev) => [...prev, replyMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-err-${messageSeqRef.current++}`,
          sender: "assistant",
          text: "দুঃখিত, এই মুহূর্তে উত্তর আনা যায়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleSelectTopic(item: (typeof QUICK_INTENTS)[number]) {
    if (isSending) return;
    setActiveIntent(item.intent);
    setMessages((prev) => [
      ...prev,
      {
        id: `topic-${messageSeqRef.current++}`,
        sender: "assistant",
        text: item.assistantPrompt,
        links: [...item.links],
      },
    ]);
    inputRef.current?.focus();
  }

  function handleResetChat() {
    setMessages(INITIAL_MESSAGES);
    setActiveIntent("general");
    setSessionToken(undefined);
    setDraft("");
    inputRef.current?.focus();
  }

  function handleSend(event: FormEvent) {
    event.preventDefault();
    void sendChatMessage(draft, activeIntent);
  }

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {!chatOpen ? (
        <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
          <button
            ref={launcherRef}
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="কৃষিসেবা সহায়তা চ্যাট খুলুন"
            aria-expanded={chatOpen}
            className="group relative inline-flex h-12 w-12 items-center justify-center gap-2 rounded-full border border-on-primary/25 bg-primary text-on-primary shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl sm:h-12 sm:w-auto sm:px-4"
          >
            <span className="relative inline-flex items-center justify-center">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span
                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-primary bg-emerald-400"
                aria-hidden="true"
              />
            </span>
            <span className="hidden text-sm font-semibold tracking-tight sm:inline">
              জিজ্ঞাসা করুন
            </span>
          </button>
        </div>
      ) : null}

      {chatOpen ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby={drawerTitleId}
          className="fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl sm:right-6 sm:bottom-6"
        >
          <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-on-primary">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-on-primary/15 text-on-primary">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 id={drawerTitleId} className="text-sm font-bold leading-tight text-on-primary">
                  কৃষিসেবা সহায়তা
                </h2>
                <p className="text-[11px] text-on-primary/80">
                  গাছের যত্ন · পণ্য · যেকোনো প্রশ্ন
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 ? (
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="নতুন চ্যাট শুরু করুন"
                  aria-label="নতুন চ্যাট শুরু করুন"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-primary/85 transition-colors hover:bg-on-primary/15 hover:text-on-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label="চ্যাট বন্ধ করুন"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-primary/85 transition-colors hover:bg-on-primary/15 hover:text-on-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {messages.length <= 2 ? (
            <div className="flex flex-wrap gap-1.5 border-b border-border bg-background/70 px-3.5 py-2.5">
              {QUICK_INTENTS.map((item) => {
                const selected = activeIntent === item.intent;
                return (
                  <button
                    key={item.intent}
                    type="button"
                    disabled={isSending}
                    onClick={() => handleSelectTopic(item)}
                    aria-pressed={selected}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                      selected
                        ? "border-primary bg-primary text-on-primary"
                        : "border-border bg-surface text-primary hover:border-primary/40 hover:bg-surface-muted"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="flex h-80 flex-col gap-2.5 overflow-y-auto px-3.5 py-3.5 [scrollbar-width:thin] sm:h-96">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`w-fit max-w-[82%] px-3.5 py-2.5 text-sm shadow-2xs ${
                  msg.sender === "user"
                    ? "ml-auto rounded-2xl rounded-br-sm bg-primary text-on-primary"
                    : "mr-auto rounded-2xl rounded-bl-sm bg-surface-muted text-foreground"
                }`}
              >
                <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                {msg.links && msg.links.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.links.map((link) => (
                      <Link
                        key={link.href + link.label}
                        href={link.href}
                        onClick={() => setChatOpen(false)}
                        className="inline-flex items-center rounded-lg border border-primary/20 bg-surface px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {isSending ? (
              <div
                aria-label="উত্তর তৈরি হচ্ছে"
                className="mr-auto inline-flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm bg-surface-muted px-4 py-3"
              >
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60" />
              </div>
            ) : null}
            <div ref={listEndRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="border-t border-border bg-surface p-3"
          >
            <label htmlFor="support-chat-input" className="sr-only">
              আপনার প্রশ্ন লিখুন
            </label>
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-background p-1 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <input
                id="support-chat-input"
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  QUICK_INTENTS.find((item) => item.intent === activeIntent)
                    ?.placeholder ?? "আপনার যেকোনো প্রশ্ন লিখুন..."
                }
                className="min-h-9 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-foreground-muted"
              />
              <button
                type="submit"
                disabled={isSending || !draft.trim()}
                aria-label="পাঠান"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}

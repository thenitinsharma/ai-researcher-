"use client";

import { useRef, useState, useEffect } from "react";
import { Send } from "lucide-react";
import { sendChatMessage } from "@/lib/api";
import type { ChatMessage } from "@/lib/types";
import ChatMessageItem from "./ChatMessageItem";
import StatusBadge, { Status } from "./StatusBadge";

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "I'm your research agent. Tell me a field or question you're curious about — physics, ML, quant finance, whatever — and I'll help you find recent arXiv papers, dig into one, and eventually draft a new paper from the ideas we find.",
  createdAt: Date.now(),
};

export default function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send() {
    const content = input.trim();
    if (!content) return;
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      createdAt: Date.now(),
    };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setStatus("loading");
    try {
      const { reply } = await sendChatMessage(next);
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "assistant", content: reply, createdAt: Date.now() },
      ]);
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "I couldn't reach the research backend just now. Check that the API server is running and NEXT_PUBLIC_API_URL is set correctly.",
          createdAt: Date.now(),
        },
      ]);
    }
  }

  return (
    <section className="flex h-[32rem] flex-col rounded-md border border-line bg-surface sm:h-[36rem]">
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
        {messages.map((m) => (
          <ChatMessageItem key={m.id} message={m} />
        ))}
        {status === "loading" && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-2.5">
              <StatusBadge status="loading" label="Thinking…" />
            </div>
          </div>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex items-end gap-2 border-t border-line p-3 sm:p-4"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder="Ask about a research field or paste a paper idea…"
          className="max-h-32 flex-1 resize-none rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-inkSoft/70 focus:border-teal"
        />
        <button
          type="submit"
          disabled={!input.trim() || status === "loading"}
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition hover:bg-teal-deep disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={16} strokeWidth={1.75} />
        </button>
      </form>
    </section>
  );
}

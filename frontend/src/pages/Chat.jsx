import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { RobotAvatar, RobotHero } from "../components/Robot";
import { streamChat } from "../api";

const CHIPS = [
  { label: "Skills", q: "What are Samarth's skills?" },
  { label: "Education", q: "Tell me about Samarth's education." },
  { label: "Experience", q: "What experience does Samarth have?" },
  { label: "Contact", q: "How can I contact Samarth?" },
];

const TOPICS = [
  { label: "Projects overview", q: "What projects has Samarth built?" },
  { label: "Skills and tools", q: "What tools and technologies does Samarth use?" },
  { label: "Education", q: "Tell me about Samarth's education." },
];

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages, error]);

  async function send(text) {
    const message = text.trim();
    if (!message || loading) return;

    setError("");
    setInput("");
    // add the user's message and an empty assistant message we will fill token by token
    setMessages((prev) => [...prev, { role: "user", content: message }, { role: "assistant", content: "" }]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat({
        message,
        sessionId,
        signal: controller.signal,
        onSession: setSessionId,
        onToken: (token) =>
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            copy[copy.length - 1] = { ...last, content: last.content + token };
            return copy;
          }),
      });
    } catch (e) {
      if (e.name !== "AbortError") {
        setError(e.message || "Something went wrong.");
        // drop the empty assistant bubble if nothing arrived
        setMessages((prev) => (prev[prev.length - 1]?.content === "" ? prev.slice(0, -1) : prev));
      }
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    abortRef.current?.abort();
    setMessages([]);
    setSessionId(null);
    setError("");
    setInput("");
    setLoading(false);
  }

  const empty = messages.length === 0;

  return (
    <div className="relative h-dvh overflow-hidden bg-black-gradient text-[#f2f2f3]">
      <div className="relative flex h-full">
        {/* side panel (desktop) */}
        <aside className="hidden w-[260px] shrink-0 flex-col gap-5 border-r border-white/[0.08] bg-[rgba(6,6,7,0.86)] p-5 md:flex">
          <Link to="/" className="flex items-center gap-2.5">
            <RobotAvatar size={34} />
            <span className="font-display text-2xl font-semibold">SamPedia</span>
          </Link>
          <button onClick={newChat} className="h-11 rounded-xl bg-white text-[15px] font-semibold text-black">
            New chat
          </button>
          <div className="text-[13px] font-medium tracking-wider text-[#A0A3AA]">TRY ASKING</div>
          <div className="flex flex-col gap-1">
            {TOPICS.map((t) => (
              <button
                key={t.label}
                onClick={() => send(t.q)}
                disabled={loading}
                className="h-11 rounded-[10px] border border-transparent px-3 text-left text-[15px] hover:border-white/[0.14] hover:bg-white/[0.08] disabled:opacity-50"
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
            <div>
              <div className="text-base font-semibold">Samarth Mishra</div>
              <div className="mt-1 text-[13px] leading-snug text-[#A0A3AA]">
                B.Tech CSE (Big Data Analytics), Parul University
              </div>
            </div>
            <a
              href="/Samarth_Mishra_Resume.pdf"
              download
              className="flex h-11 items-center justify-center rounded-[10px] border border-white/50 text-sm font-semibold"
            >
              Download resume
            </a>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center justify-between px-4 md:justify-end md:px-8">
            <Link to="/" className="flex items-center gap-2 md:hidden">
              <RobotAvatar size={28} />
              <span className="font-display text-lg font-semibold">SamPedia</span>
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-white/[0.14] bg-black/40 px-3 py-1.5 text-[13px] text-[#A0A3AA]">
              <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_#fff]" />
              Online
            </div>
          </header>

          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[760px] px-4 pb-4">
              {empty && (
                <div className="flex flex-col items-center gap-1.5 pt-6 text-center md:pt-10">
                  <RobotHero size={112} />
                  <h1 className="font-display text-3xl font-semibold tracking-tight">SamPedia</h1>
                  <p className="text-[15px] text-[#A0A3AA]">
                    Ask me about Samarth Mishra's work, skills and education.
                  </p>
                </div>
              )}

              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="mt-5 flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl border border-white/[0.12] bg-white/[0.08] px-4 py-2.5 text-sm leading-normal md:max-w-[480px]">
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="mt-5 flex items-start gap-3.5">
                    <RobotAvatar className="shrink-0" />
                    <div className="md min-w-0 flex-1 pt-0.5 text-[15px] leading-relaxed">
                      {m.content ? <ReactMarkdown>{m.content}</ReactMarkdown> : <span className="typing-dot" />}
                      {loading && i === messages.length - 1 && m.content && <span className="typing-dot ml-2" />}
                    </div>
                  </div>
                )
              )}

              {error && (
                <div role="alert" className="mt-5 rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-sm">
                  {error}
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="shrink-0 px-4 pb-3 md:pb-4">
            <div className="mx-auto w-full max-w-[760px]">
              <div className="flex gap-2.5 overflow-x-auto pb-3">
                {CHIPS.map((c) => (
                  <button
                    key={c.label}
                    onClick={() => send(c.q)}
                    disabled={loading}
                    className="h-11 shrink-0 rounded-full border border-white/[0.18] bg-black/50 px-[18px] text-sm font-medium disabled:opacity-50"
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="flex h-[60px] items-center gap-3 rounded-full border border-white/[0.35] bg-[rgba(10,10,12,0.78)] pl-6 pr-2 shadow-[0_0_0_4px_rgba(255,255,255,0.05),0_10px_32px_rgba(0,0,0,0.6)] focus-within:border-white/70"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1000}
                  aria-label="Ask a question about Samarth"
                  placeholder="Ask about projects, skills, education..."
                  className="h-11 flex-1 bg-transparent text-base text-[#F2F2F3] outline-none placeholder:text-[#A0A3AA]"
                />
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={loading || !input.trim()}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white to-[#c9ccd3] disabled:opacity-40"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#000" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 10h13M11 5l5 5-5 5" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

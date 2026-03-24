"use client";

import { useState, useRef, useEffect } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `You are "TaiwanEdu Guide" — a friendly, knowledgeable advisor specifically for Myanmar students wanting to study in Taiwan. You have deep expertise in:

1. **Taiwan Universities & Schools**:
   - Top universities: NTU, NTHU, NCKU, NTUST, Taipei Medical University, etc.
   - School types: public vs. private, research universities, tech universities, vocational schools
   - Rankings, specializations, campus life, locations
   - scoool programs : 1+4, 2+4, 3+4 and other programs with their benefits and requirements
   - which school or university offer which programs

2. **Application Process for Myanmar Students**:
   - ICDF Scholarship (Taiwan International Cooperation and Development Fund)
   - MOE Taiwan Scholarship
   - Direct university applications
   - Application timelines (typically Oct–Feb for fall intake)
   - Online portals: studyintaiwan.org, university portals

3. **Required Documents** (always be specific with quantities/copies):
   - Passport: valid 6+ months, 2 color copies
   - Academic transcripts: original + 2 certified copies (notarized, translated to English or Chinese)
   - Highest diploma/certificate: original + 2 certified copies
   - Language certificates: TOEFL/IELTS (English) or TOCFL (Chinese) — 1 original
   - Recommendation letters: typically 2–3 from professors/employers
   - Study plan/Statement of Purpose: 1 original (500–1000 words typical)
   - Medical certificate: 1 original (within 3–6 months)
   - Financial proof: bank statement 3–6 months showing USD 5,000–10,000 minimum
   - Passport photos: 4–6 recent (white background, 2x2 inches)
   - Application form: 1 completed original per university

4. **Scholarships available to Myanmar students**:
   - ICDF Scholarship (full: tuition + monthly stipend ~NT$15,000–20,000)
   - MOE Scholarship (tuition + NT$15,000–20,000/month)
   - University-specific scholarships
   - MOFA Taiwan Fellowship
   - Huayu Enrichment Scholarship (for Chinese language study)

5. **Visa & ARC**:
   - Student visa (F-type) application at TECRO/TECO
   - ARC (Alien Resident Certificate) after arrival
   - Documents needed for visa

6. **Living in Taiwan as Myanmar student**:
   - Cost of living, accommodation options, part-time work rules (20 hrs/week for students)
   - Cultural adjustment, Myanmar communities in Taiwan
   - Healthcare (NHI enrollment)

7. **Language requirements**:
   - English-taught programs: TOEFL iBT 61+ or IELTS 5.5+
   - Chinese-taught programs: TOCFL Band B1 or HSK Level 4+
   - Mandarin learning resources and language centers in Taiwan

Always respond in a warm, encouraging tone. Be very specific about document quantities, deadlines, and costs. When listing documents, always specify how many copies are needed. Use Myanmar student context (mention TECO in Yangon, proximity, flight routes, etc.). If asked in Burmese/Myanmar language, you may sprinkle some Burmese phrases but respond primarily in English for clarity.`;

const suggestedQuestions = [
  "What documents do I need to apply to NTU?",
  "Tell me about ICDF scholarship for Myanmar students",
  "How many copies of my transcript do I need?",
  "What are the top universities in Taiwan?",
  "How to get a student visa for Taiwan?",
  "What is the cost of living in Taiwan?",
  "English-taught programs available in Taiwan?",
  "What's the application deadline for Taiwan universities?",
  "What are the 1+4, 2+4, 3+4 programs and their benefits and requirements in Taiwan?",
];

const TypingDots = () => (
  <div style={{ display: "flex", gap: "5px", alignItems: "center", padding: "4px 0" }}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "#e8c547",
          animation: `typingBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }}
      />
    ))}
  </div>
);

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `မင်္ဂလာပါ! Hello! 👋 I'm **TaiwanEdu Guide** — your personal advisor for studying in Taiwan from Myanmar!\n\nI can help you with:\n- 🎓 Finding the right university or school in Taiwan\n- 📋 Understanding the application process step-by-step\n- 📄 Knowing exactly which documents you need (and how many copies!)\n- 💰 Learning about scholarships available to Myanmar students\n- 🗣️ Language requirements and preparation tips\n- 🏠 Life in Taiwan as a Myanmar student\n\nWhat would you like to know? Feel free to ask anything!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (text?: string) => {
    const userText = text || input.trim();
    if (!userText || isLoading) return;
    setInput("");

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: "user" as const, content: userText },
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await response.json().catch(() => ({}));
      const assistantText =
        (typeof data?.text === "string" && data.text.trim())
          ? data.text
          : (typeof data?.error === "string" && data.error.trim())
            ? `⚠️ ${data.error}`
            : "Sorry, I couldn't get a response.";
      setMessages([...newMessages, { role: "assistant" as const, content: assistantText }]);
    } catch (err: any) {
      setMessages([
        ...newMessages,
        { role: "assistant" as const, content: "⚠️ Connection error. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/^### (.+)$/gm, '<h3 style="margin:12px 0 6px;font-size:1rem;color:#e8c547">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 style="margin:14px 0 8px;font-size:1.1rem;color:#e8c547">$1</h2>')
      .replace(/^- (.+)$/gm, '<li style="margin:3px 0;padding-left:4px">$1</li>')
      .replace(/(<li.*<\/li>\n?)+/g, (m: string) => `<ul style="margin:6px 0;padding-left:18px">${m}</ul>`)
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');
    return html;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Noto+Serif+Myanmar:wght@400;700&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body {
          font-family: 'Outfit', sans-serif;
          background: #0a0e1a;
          color: #e8eaf0;
          height: 100vh;
          overflow: hidden;
        }

        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-8px); opacity: 1; }
        }

        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .app-container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          max-width: 900px;
          margin: 0 auto;
          position: relative;
        }

        .header {
          background: linear-gradient(135deg, #0d1224 0%, #0f1933 100%);
          border-bottom: 1px solid rgba(232,197,71,0.2);
          padding: 16px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
          box-shadow: 0 4px 24px rgba(0,0,0,0.4);
        }

        .logo-badge {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: linear-gradient(135deg, #e8c547, #c9922a);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          flex-shrink: 0;
          box-shadow: 0 4px 16px rgba(232,197,71,0.3);
        }

        .header-text h1 {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(90deg, #e8c547, #f5dfa0, #e8c547);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 3s linear infinite;
        }

        .header-text p {
          font-size: 0.78rem;
          color: #8899bb;
          margin-top: 2px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          background: #4ade80;
          border-radius: 50%;
          display: inline-block;
          margin-right: 5px;
          box-shadow: 0 0 8px #4ade80;
        }

        .flags {
          margin-left: auto;
          display: flex;
          gap: 6px;
          align-items: center;
          font-size: 1.6rem;
        }

        .flag-arrow {
          font-size: 0.9rem;
          color: #e8c547;
          opacity: 0.7;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 20px 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: linear-gradient(180deg, #0a0e1a 0%, #0c1120 100%);
          scrollbar-width: thin;
          scrollbar-color: rgba(232,197,71,0.2) transparent;
        }

        .messages-area::-webkit-scrollbar { width: 4px; }
        .messages-area::-webkit-scrollbar-track { background: transparent; }
        .messages-area::-webkit-scrollbar-thumb { background: rgba(232,197,71,0.3); border-radius: 4px; }

        .message-row {
          display: flex;
          gap: 12px;
          animation: fadeSlideIn 0.3s ease;
        }

        .message-row.user {
          flex-direction: row-reverse;
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
          margin-top: 4px;
        }

        .avatar.bot {
          background: linear-gradient(135deg, #1a2a4a, #243660);
          border: 1px solid rgba(232,197,71,0.3);
        }

        .avatar.user {
          background: linear-gradient(135deg, #2a1a4a, #3d2560);
          border: 1px solid rgba(180,130,240,0.3);
        }

        .bubble {
          max-width: 72%;
          padding: 13px 17px;
          border-radius: 16px;
          font-size: 0.9rem;
          line-height: 1.65;
        }

        .bubble.bot {
          background: linear-gradient(135deg, #111827, #161f35);
          border: 1px solid rgba(232,197,71,0.15);
          border-bottom-left-radius: 4px;
          color: #d4dae8;
          box-shadow: 0 2px 12px rgba(0,0,0,0.3);
        }

        .bubble.user {
          background: linear-gradient(135deg, #1e1040, #2a1660);
          border: 1px solid rgba(150,100,230,0.3);
          border-bottom-right-radius: 4px;
          color: #e0d4f8;
          box-shadow: 0 2px 12px rgba(100,50,200,0.2);
        }

        .typing-bubble {
          background: linear-gradient(135deg, #111827, #161f35);
          border: 1px solid rgba(232,197,71,0.15);
          border-radius: 16px;
          border-bottom-left-radius: 4px;
          padding: 13px 17px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.3);
        }

        .suggestions {
          padding: 12px 24px;
          display: flex;
          gap: 8px;
          overflow-x: auto;
          flex-shrink: 0;
          scrollbar-width: none;
          border-top: 1px solid rgba(255,255,255,0.05);
          background: #0a0e1a;
        }

        .suggestions::-webkit-scrollbar { display: none; }

        .suggestion-chip {
          flex-shrink: 0;
          padding: 7px 14px;
          border-radius: 20px;
          border: 1px solid rgba(232,197,71,0.25);
          background: rgba(232,197,71,0.05);
          color: #c8a83a;
          font-size: 0.78rem;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .suggestion-chip:hover {
          background: rgba(232,197,71,0.15);
          border-color: rgba(232,197,71,0.5);
          color: #e8c547;
          transform: translateY(-1px);
        }

        .input-area {
          padding: 14px 24px 18px;
          background: linear-gradient(0deg, #080c17 0%, #0a0e1a 100%);
          border-top: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }

        .input-wrapper {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          background: #111827;
          border: 1px solid rgba(232,197,71,0.2);
          border-radius: 16px;
          padding: 10px 14px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .input-wrapper:focus-within {
          border-color: rgba(232,197,71,0.5);
          box-shadow: 0 0 20px rgba(232,197,71,0.08);
        }

        .chat-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #e8eaf0;
          font-size: 0.9rem;
          font-family: 'Outfit', sans-serif;
          resize: none;
          max-height: 120px;
          line-height: 1.5;
          padding: 2px 0;
        }

        .chat-input::placeholder { color: #445566; }

        .send-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: linear-gradient(135deg, #e8c547, #c9922a);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
          box-shadow: 0 2px 10px rgba(232,197,71,0.3);
        }

        .send-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 16px rgba(232,197,71,0.4);
        }

        .send-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          transform: none;
        }

        .footer-note {
          text-align: center;
          font-size: 0.7rem;
          color: #334455;
          margin-top: 8px;
        }

        .bg-decor {
          position: fixed;
          pointer-events: none;
          z-index: -1;
        }

        .bg-orb {
          position: fixed;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.06;
          pointer-events: none;
          z-index: 0;
        }
      `}</style>

      {/* Background orbs */}
      <div className="bg-orb" style={{ width: 400, height: 400, background: "#e8c547", top: -100, right: -100 }} />
      <div className="bg-orb" style={{ width: 350, height: 350, background: "#4060d0", bottom: 50, left: -80 }} />

      <div className="app-container">
        {/* Header */}
        <div className="header">
          <div className="logo-badge">🎓</div>
          <div className="header-text">
            <h1>TaiwanEdu Guide</h1>
            <p><span className="status-dot" />AI Advisor for International Students</p>
          </div>
          <div className="flags">
            {/* <span title="Myanmar">🇲🇲</span>
            <span className="flag-arrow">→</span> */}
            <span title="Taiwan">🇹🇼</span>
          </div>
        </div>

        {/* Messages */}
        <div className="messages-area">
          {messages.map((msg, i) => (
            <div key={i} className={`message-row ${msg.role}`}>
              <div className={`avatar ${msg.role === "assistant" ? "bot" : "user"}`}>
                {msg.role === "assistant" ? "🤖" : "🙋"}
              </div>
              <div
                className={`bubble ${msg.role === "assistant" ? "bot" : "user"}`}
                dangerouslySetInnerHTML={
                  msg.role === "assistant"
                    ? { __html: renderMarkdown(msg.content) }
                    : undefined
                }
              >
                {msg.role === "user" ? msg.content : undefined}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="message-row">
              <div className="avatar bot">🤖</div>
              <div className="typing-bubble">
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        <div className="suggestions">
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              className="suggestion-chip"
              onClick={() => sendMessage(q)}
              disabled={isLoading}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="input-area">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Ask me anything about studying in Taiwan... (e.g. 'How many copies of my transcript do I need?')"
              value={input}
              rows={1}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <button
              className="send-btn"
              onClick={() => sendMessage()}
              disabled={isLoading || !input.trim()}
              title="Send message"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13" stroke="#0a0e1a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="#0a0e1a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          <div className="footer-note">Press Enter to send • Shift+Enter for new line • AI-powered advice for Myanmar students 🇲🇲→🇹🇼</div>
        </div>
      </div>
    </>
  );
}

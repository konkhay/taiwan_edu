import { NextResponse } from "next/server";

export const runtime = "nodejs";

function coerceString(v: unknown): string {
  return typeof v === "string" ? v : "";
}

type ChatMessage = { role: string; content: string };

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY || process.env.taiwan_guide;

  // #region agent log
  fetch('http://127.0.0.1:7889/ingest/81040bd3-621d-48c2-98af-ba548d01ed32',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c949da'},body:JSON.stringify({sessionId:'c949da',runId:'pre-fix',hypothesisId:'H-env',location:'app/api/chat/route.ts:POST',message:'env check',data:{hasApiKey:!!apiKey,hasGROQ_API_KEY:!!process.env.GROQ_API_KEY,has_taiwan_guide:!!process.env.taiwan_guide,matchingNames:Object.keys(process.env).filter((k)=>k.toLowerCase().includes('groq')||k.toLowerCase().includes('taiwan')).slice(0,20)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion agent log

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing GROQ_API_KEY (or taiwan_guide) in environment." },
      { status: 500 },
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const system = coerceString(body?.system);
  const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];

  const groqMessages = [
    ...(system ? [{ role: "system", content: system }] : []),
    ...messages.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: coerceString(m.content),
    })),
  ];

  const url = "https://api.groq.com/openai/v1/chat/completions";

  try {
    // #region agent log
    fetch('http://127.0.0.1:7889/ingest/81040bd3-621d-48c2-98af-ba548d01ed32',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c949da'},body:JSON.stringify({sessionId:'c949da',runId:'pre-fix',hypothesisId:'H-groq',location:'app/api/chat/route.ts:POST',message:'calling groq',data:{msgCount:groqMessages.length,model:'llama-3.1-8b-instant'},timestamp:Date.now()})}).catch(()=>{});
    // #endregion agent log

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: groqMessages,
        temperature: 0.4,
        max_tokens: 800,
      }),
    });

    const json: any = await resp.json().catch(() => ({}));

    const text = coerceString(json?.choices?.[0]?.message?.content);

    if (!resp.ok) {
      // #region agent log
      fetch('http://127.0.0.1:7889/ingest/81040bd3-621d-48c2-98af-ba548d01ed32',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c949da'},body:JSON.stringify({sessionId:'c949da',runId:'pre-fix',hypothesisId:'H-groq',location:'app/api/chat/route.ts:POST',message:'groq non-200',data:{status:resp.status,hasErrorMsg:!!json?.error?.message},timestamp:Date.now()})}).catch(()=>{});
      // #endregion agent log
      return NextResponse.json(
        { error: json?.error?.message || "Groq request failed." },
        { status: 502 },
      );
    }

    return NextResponse.json({ text: text || "Sorry, I couldn't get a response." });
  } catch (err: any) {
    // #region agent log
    fetch('http://127.0.0.1:7889/ingest/81040bd3-621d-48c2-98af-ba548d01ed32',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c949da'},body:JSON.stringify({sessionId:'c949da',runId:'pre-fix',hypothesisId:'H-groq',location:'app/api/chat/route.ts:POST',message:'groq threw',data:{errName:err?.name,errMessage:String(err?.message||err)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion agent log
    return NextResponse.json({ error: "Server error calling Groq." }, { status: 500 });
  }
}


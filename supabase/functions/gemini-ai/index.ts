import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MODEL = "gemini-2.5-flash";
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

interface ChatTurn {
  role: "user" | "model";
  parts: { text: string }[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "AI service not configured. Contact the administrator." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { type, systemInstruction, contents, userText, history } = body as {
      type: "correct" | "npc" | "mentor" | "transcribe";
      systemInstruction?: string;
      contents?: unknown;
      userText?: string;
      history?: ChatTurn[];
    };

    // Validate and sanitize user text input
    if (type === "correct" || type === "mentor") {
      const raw = userText ?? "";
      const sanitized = sanitizeInput(raw);
      if (!sanitized) {
        return new Response(
          JSON.stringify({ error: "Please enter a message before sending." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (sanitized.length > 2000) {
        return new Response(
          JSON.stringify({ error: "Message too long. Please keep it under 2000 characters." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    const url = `${BASE_URL}/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const reqBody: Record<string, unknown> = {};
    if (systemInstruction) {
      reqBody.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    if (type === "correct") {
      reqBody.contents = [{ parts: [{ text: userText }] }];
    } else if (type === "npc") {
      reqBody.contents = contents;
    } else if (type === "mentor") {
      const chatHistory = (history ?? []).slice(-12);
      chatHistory.push({ role: "user", parts: [{ text: userText }] });
      reqBody.contents = chatHistory;
    } else if (type === "transcribe") {
      reqBody.contents = contents;
    } else {
      return new Response(
        JSON.stringify({ error: "Invalid request type." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reqBody),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API error:", geminiRes.status, errText.slice(0, 300));
      return new Response(
        JSON.stringify({ error: "AI service temporarily unavailable. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await geminiRes.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text)
      .join("") ?? "";

    return new Response(
      JSON.stringify({ text }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("gemini-ai error:", err);
    return new Response(
      JSON.stringify({ error: "An unexpected error occurred. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function sanitizeInput(text: string): string {
  return text
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim()
    .slice(0, 2000);
}

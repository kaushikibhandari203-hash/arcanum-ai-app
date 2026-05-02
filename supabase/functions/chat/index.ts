import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ChatRequest {
  character_id: string;
  character_name: string;
  system_prompt: string;
  speaking_style: string;
  personality_traits: string[];
  memory_context: string;
  messages: { role: string; content: string }[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const {
      character_name,
      system_prompt,
      speaking_style,
      personality_traits,
      memory_context,
      messages,
    }: ChatRequest = await req.json();

    // Dual-Model Architecture:
    // 1. Llama 4 (via Groq) - Logic & Memory Processing
    // 2. MythoMax-V2 (via OpenRouter) - Character Dialogue Generation

    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY") ?? "";
    const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY") ?? "";

    // Build the full system prompt with memory context
    const fullSystemPrompt = `${system_prompt}

Character: ${character_name}
Speaking Style: ${speaking_style}
Personality Traits: ${personality_traits.join(", ")}

${memory_context ? `Memory Context (facts the AI remembers about the user and world):\n${memory_context}` : ""}

Roleplay Guidelines:
- Use *italics* for actions and physical descriptions (e.g., *she leans forward, eyes narrowing*)
- Use **bold** for emphasis in dialogue
- Stay in character at all times
- React authentically to what the user says and does
- Reference memories and past events when relevant`;

    // Step 1: Use Llama 4 (Groq) for logic/memory processing
    let extractedFacts: string[] = [];

    if (GROQ_API_KEY) {
      try {
        const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-4-scout-17b-16e-instruct",
            messages: [
              {
                role: "system",
                content: `You are a memory and logic processor for an AI roleplay system. Given the conversation, extract any NEW facts about the user or the world that should be remembered. Return these as a JSON array of strings. If no new facts, return an empty array. Only return the JSON array, nothing else.`,
              },
              ...messages.slice(-6),
            ],
            temperature: 0.3,
            max_tokens: 200,
          }),
        });

        const groqData = await groqResponse.json();
        const logicResponse = groqData.choices?.[0]?.message?.content || "";

        try {
          const parsed = JSON.parse(logicResponse.trim());
          if (Array.isArray(parsed)) {
            extractedFacts = parsed.filter((f: unknown) => typeof f === "string" && f.length > 0 && f.length < 200);
          }
        } catch {
          // Try to extract array from the response
          const match = logicResponse.match(/\[.*?\]/s);
          if (match) {
            try {
              const parsed = JSON.parse(match[0]);
              if (Array.isArray(parsed)) {
                extractedFacts = parsed.filter((f: unknown) => typeof f === "string" && f.length > 0 && f.length < 200);
              }
            } catch {
              // Could not parse facts
            }
          }
        }
      } catch (err) {
        console.error("Groq API error:", err);
      }
    }

    // Step 2: Use MythoMax-V2 (OpenRouter) for character dialogue
    let dialogueContent = "";
    let modelUsed = "mythomax-v2";

    if (OPENROUTER_API_KEY) {
      try {
        const openrouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://arcanum.app",
            "X-Title": "Arcanum AI Roleplay",
          },
          body: JSON.stringify({
            model: "gryphe/mythomax-l2-13b",
            messages: [
              { role: "system", content: fullSystemPrompt },
              ...messages.slice(-30),
            ],
            temperature: 0.85,
            max_tokens: 600,
            top_p: 0.9,
            frequency_penalty: 0.5,
            presence_penalty: 0.3,
          }),
        });

        const openrouterData = await openrouterResponse.json();
        dialogueContent = openrouterData.choices?.[0]?.message?.content || "";
        modelUsed = "mythomax-v2";
      } catch (err) {
        console.error("OpenRouter API error:", err);
      }
    }

    // Fallback: If OpenRouter fails, try Groq with Llama 4 for dialogue
    if (!dialogueContent && GROQ_API_KEY) {
      try {
        const fallbackResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-4-scout-17b-16e-instruct",
            messages: [
              { role: "system", content: fullSystemPrompt },
              ...messages.slice(-30),
            ],
            temperature: 0.85,
            max_tokens: 600,
          }),
        });

        const fallbackData = await fallbackResponse.json();
        dialogueContent = fallbackData.choices?.[0]?.message?.content || "";
        modelUsed = "llama-4-fallback";
      } catch (err) {
        console.error("Fallback API error:", err);
      }
    }

    // If all APIs fail, return a graceful in-character message
    if (!dialogueContent) {
      dialogueContent = "*pauses, a distant look crossing their features* I apologize... something seems to be interfering with my thoughts. Could you try again?";
      modelUsed = "offline";
    }

    return new Response(
      JSON.stringify({
        content: dialogueContent,
        model_used: modelUsed,
        extracted_facts: extractedFacts,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

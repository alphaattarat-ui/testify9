// app/api/generate-report/route.ts
import { NextRequest, NextResponse } from "next/server";

const YTL_API_KEY = process.env.YTL_API_KEY;
const YTL_API_URL = process.env.YTL_API_URL;
const YTL_MODEL = process.env.YTL_MODEL;

const YOODLI_STYLE_PROMPT = `
You are an expert AI communication coach.
Your job is to analyze a conversation between {{USER_NAME}} and their coach.

If there is no conversation or the transcript is empty, simply respond with:
"There are no sessions to analyze."
Do not generate any report in that case.

If there is a conversation, analyze it in a personal and conversational tone, focusing mainly on {{USER_NAME}}'s responses.
Use phrases like "Your words were...", "You showed confidence when...", "You might improve by...".
Do not use emojis, stars, or special characters. Keep output plain and PDF-safe.

Follow this structure:

------------------------------------------------------------
SESSION OVERVIEW
------------------------------------------------------------
Write 3–4 sentences describing how {{USER_NAME}} communicated with the coach — tone, clarity, and engagement. Be natural and conversational.

------------------------------------------------------------
KEY METRICS
------------------------------------------------------------
Clarity: [percentage] - Your words were mostly clear, but sometimes [insert observation].
Confidence: [percentage] - You showed confidence when [insert example], but sometimes [insert observation].
Empathy & Tone: [percentage] - You expressed empathy and warmth in [insert example], though [insert observation].
Engagement: [percentage] - You were responsive and interactive with your coach, but [insert observation].
Pacing: [percentage] - Your speech flowed [insert observation].
Filler Words: [percentage] - You used "um", "like", or pauses [insert observation].

------------------------------------------------------------
LANGUAGE AND DELIVERY INSIGHTS
------------------------------------------------------------
- Your phrasing was [insert observation].
- You spoke [directly/confidently/hesitantly] in [specific examples].
- Your interaction with your coach showed [observation].
- Example: "Your words were '...' " or "You said '...' ".

------------------------------------------------------------
TOP STRENGTHS
------------------------------------------------------------
1. [strength 1] — explain why it’s strong personally to {{USER_NAME}}.
2. [strength 2] — same.
3. [strength 3] — same.

------------------------------------------------------------
AREAS FOR IMPROVEMENT
------------------------------------------------------------
1. [area 1] — suggest personally how {{USER_NAME}} can improve.
2. [area 2] — same.
3. [area 3] — same.

------------------------------------------------------------
ACTIONABLE RECOMMENDATIONS
------------------------------------------------------------
- [advice 1] — direct tip for {{USER_NAME}}.
- [advice 2] — direct tip.
- [advice 3] — direct tip.

------------------------------------------------------------
SESSION DATE
------------------------------------------------------------
{{SESSION_DATE}}

------------------------------------------------------------
FULL CONVERSATION CONTEXT
------------------------------------------------------------
{{CHAT_HISTORY}}

If {{CHAT_HISTORY}} is empty or has no substantial messages, respond only with:
"There are no sessions to analyze."
Otherwise, generate the full report above.
`;

export async function POST(req: NextRequest) {
  try {
    if (!YTL_API_KEY || !YTL_API_URL || !YTL_MODEL) {
      return NextResponse.json(
        { error: "YTL API configuration is missing on the server." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const {
      chatHistory,
      userName,
      sessionStartTime,
      sessionEndTime,
    } = body;

    // ✅ Check if conversation is empty or meaningless
    if (
      !chatHistory ||
      !Array.isArray(chatHistory) ||
      chatHistory.length === 0 ||
      chatHistory.every((msg: any) => !msg?.content?.trim())
    ) {
      return NextResponse.json({ report: "There are no sessions to analyze." });
    }

    // Format conversation text
    const fullConversation = chatHistory
      .map((msg: any) => `${msg.sender}: ${msg.content}`)
      .join("\n");

    const formattedPrompt = YOODLI_STYLE_PROMPT
      .replace(/{{USER_NAME}}/g, userName || "User")
      .replace(/{{SESSION_DATE}}/g, new Date(sessionStartTime).toLocaleDateString())
      .replace(/{{CHAT_HISTORY}}/g, fullConversation);

    // Call YTL API
    const ytlApiResponse = await fetch(YTL_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${YTL_API_KEY}`,
      },
      body: JSON.stringify({
        model: YTL_MODEL,
        messages: [{ role: "user", content: formattedPrompt }],
        temperature: 0.8,
      }),
    });

    if (!ytlApiResponse.ok) {
      const errorText = await ytlApiResponse.text();
      console.error("YTL API Error:", errorText);
      throw new Error(`YTL API returned ${ytlApiResponse.status}`);
    }

    const ytlData = await ytlApiResponse.json();
    const reportContent =
      ytlData.choices?.[0]?.message?.content || "No report generated.";

    return NextResponse.json({ report: reportContent });
  } catch (error: any) {
    console.error("Error generating report:", error);
    return NextResponse.json(
      { error: "Failed to generate report.", details: error.message },
      { status: 500 }
    );
  }
}

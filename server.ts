import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to initialize Gemini SDK safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ---------------------------
// AI API Endpoints
// ---------------------------

// 1. AI Report Summary (Dashboard)
app.post("/api/ai/report-summary", async (req, res) => {
  try {
    const { role, stats } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        summary: `Revenue is up 18.4% this quarter driven by strong expansion in Enterprise fintech ($185k Stripe ARR) and high-value inbound pipelines ($210k Ramp deal). Key attention items: Acme Corp requires immediate retention outreach due to 18 days of quiet status.`,
        fallback: true
      });
    }

    const prompt = `You are an executive SaaS Revenue Director AI. Write a concise, 2-3 sentence executive summary for a user with the role '${role || 'Admin'}'. 
Current metrics context: ${JSON.stringify(stats || {})}.
Highlight key drivers, top growth channels, and 1 actionable risk or recommendation. Speak directly, professionally, and objectively without fluff or self-praise.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return res.json({ summary: response.text || "Report summary generated successfully." });
  } catch (error: any) {
    console.error("AI Report Summary Error:", error);
    return res.json({
      summary: `Revenue is up 18.4% this quarter driven by strong expansion in Enterprise fintech ($185k Stripe ARR) and high-value inbound pipelines ($210k Ramp deal). Key attention items: Acme Corp requires immediate retention outreach due to 18 days of quiet status.`,
      fallback: true
    });
  }
});

// 2. In-Context Relationship AI Summary & Next Action
app.post("/api/ai/in-context", async (req, res) => {
  const { recordType, recordData = {} } = req.body;
  try {
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        summary: `${recordData.company || recordData.name} shows high velocity. Last touchpoint was high-engagement with legal/procurement.`,
        recommendedAction: `Send a tailored follow-up with custom enterprise security documentation.`,
        suggestedDraft: `Hi ${recordData.name ? recordData.name.split(' ')[0] : 'there'},\n\nI noticed our recent review with ${recordData.company || 'your team'} went smoothly. I wanted to share our latest SOC2 Type II audit report and confirm if we're on track for this month's launch.\n\nBest regards,`,
        fallback: true
      });
    }

    const prompt = `Analyze this ${recordType} record in a SaaS CRM:
${JSON.stringify(recordData, null, 2)}

Provide:
1. Relationship Summary (1-2 sentences)
2. Recommended Next Action
3. A ready-to-send draft email message

Format output strictly as valid JSON with keys: "summary", "recommendedAction", "suggestedDraft".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("In-Context AI Error:", error);
    return res.json({
      summary: `${recordData.company || recordData.name} shows high velocity. Last touchpoint was high-engagement with legal/procurement.`,
      recommendedAction: `Send a tailored follow-up with custom enterprise security documentation.`,
      suggestedDraft: `Hi ${recordData.name ? recordData.name.split(' ')[0] : 'there'},\n\nI noticed our recent review with ${recordData.company || 'your team'} went smoothly. I wanted to share our latest SOC2 Type II audit report and confirm if we're on track for this month's launch.\n\nBest regards,`,
      fallback: true
    });
  }
});

// 3. Natural Language CRM Query Parser
app.post("/api/ai/natural-query", async (req, res) => {
  try {
    const { query } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Smart local fallback keyword analysis
      const q = (query || "").toLowerCase();
      let minDealValue = 0;
      let minDaysQuiet = 0;
      let statusFilter = undefined;
      let stageFilter = undefined;

      if (q.includes("cold") || q.includes("quiet") || q.includes("haven't been contacted")) {
        minDaysQuiet = 7;
      }
      if (q.includes("50k") || q.includes("50,000")) minDealValue = 50000;
      if (q.includes("100k") || q.includes("100,000")) minDealValue = 100000;
      if (q.includes("churn") || q.includes("risk")) statusFilter = "Churn Risk";
      if (q.includes("proposal")) stageFilter = "Proposal";
      if (q.includes("hot")) stageFilter = "Hot";

      return res.json({
        interpretation: `Filtered records matching '${query}'`,
        filters: { minDealValue, minDaysQuiet, statusFilter, stageFilter },
        fallback: true
      });
    }

    const prompt = `You are a CRM query parser. The user asked in natural language: "${query}".
Extract structured filters as JSON with optional fields:
- minDealValue: number or null
- minDaysQuiet: number of days without contact or null
- statusFilter: string ('Active', 'Churn Risk', 'Inactive', 'Onboarding') or null
- stageFilter: string ('New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost') or null
- priorityFilter: string ('Low', 'Medium', 'High') or null
- textKeyword: string or null
- interpretation: human readable sentence explaining what was filtered.

Output strictly as valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Natural Query AI Error:", error);
    return res.json({
      interpretation: `Parsed query: '${req.body.query}'`,
      filters: {},
      fallback: true
    });
  }
});

// 4. AI Email Generator with Tone
app.post("/api/ai/email-generator", async (req, res) => {
  try {
    const { name, company, history, tone, goal } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      const salutation = tone === 'formal' ? `Dear ${name},` : tone === 'urgent' ? `Hi ${name} — urgent update needed` : `Hey ${name},`;
      return res.json({
        subject: `Following up regarding ${company} & Nexus CRM Partnership`,
        body: `${salutation}\n\nI hope you are having a great week. I wanted to follow up on our previous conversation regarding ${goal || 'our platform capabilities'}.\n\nBased on your team's expansion targets at ${company}, we have put together a tailored proposal that aligns with your timeline.\n\nCould we set up a brief 15-minute sync this Thursday?\n\nBest regards,\nNexus Enterprise Sales Team`,
        fallback: true
      });
    }

    const prompt = `Draft a personalized CRM sales email to:
- Name: ${name}
- Company: ${company}
- Context/History: ${history || 'Interested in upgrading platform seats'}
- Desired Goal: ${goal || 'Schedule a follow-up demo call'}
- Tone: ${tone || 'friendly'} (Formal, Friendly, or Urgent)

Return JSON with keys: "subject", "body".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Email Generator Error:", error);
    return res.json({
      subject: `Nexus CRM & ${req.body.company || 'Partnership'} Follow-up`,
      body: `Hi ${req.body.name || 'there'},\n\nFollowing up on our recent conversation. Let us know when you have 15 mins for a quick check-in.`,
      fallback: true
    });
  }
});

// 5. AI Meeting / Call Notes Summarizer
app.post("/api/ai/meeting-summarizer", async (req, res) => {
  try {
    const { transcript } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        summary: "The client discussed expanding their seat count by 30% next quarter and requested a customized SOC2 Type II report and GDPR addendum.",
        actionItems: [
          { title: "Send SOC2 Type II report and GDPR agreement to client", dueDate: "2026-08-08", priority: "High" },
          { title: "Schedule pricing breakdown call with VP of Engineering", dueDate: "2026-08-10", priority: "Medium" }
        ],
        sentiment: "Positive",
        keyTakeaways: ["Key decision maker present", "Budget approved for Q3", "Competitor contract expires next month"],
        fallback: true
      });
    }

    const prompt = `Analyze this raw meeting transcript/notes from a sales meeting:
"""
${transcript}
"""

Extract and return JSON with:
1. "summary": Concise 2-3 sentence summary of the meeting.
2. "sentiment": "Positive", "Neutral", or "Challenging"
3. "keyTakeaways": array of strings (top 3 key points)
4. "actionItems": array of objects [{ "title": string, "dueDate": "YYYY-MM-DD", "priority": "High"|"Medium"|"Low" }]`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Meeting Summarizer Error:", error);
    return res.json({
      summary: "Client showed strong interest in enterprise deployment with high readiness.",
      actionItems: [{ title: "Send follow-up email with pricing options", dueDate: "2026-08-08", priority: "High" }],
      sentiment: "Positive",
      keyTakeaways: ["High intent", "Request for security docs"],
      fallback: true
    });
  }
});

// 6. AI Contact Enrichment
app.post("/api/ai/contact-enrichment", async (req, res) => {
  try {
    const { company, email } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        industry: "SaaS & Cloud Infrastructure",
        estimatedSize: "500-1,000 employees",
        location: "San Francisco, CA",
        suggestedTags: ["Enterprise Tech", "High Growth", "Cloud Native"],
        likelyRole: "VP of Engineering / RevOps Director",
        confidence: 0.94,
        fallback: true
      });
    }

    const prompt = `Given the company name "${company}" and email domain "${email}", infer standard corporate enrichment profile data:
Return JSON with keys:
- "industry": string
- "estimatedSize": string (e.g. "250-500 employees")
- "location": string (e.g. "San Francisco, CA")
- "suggestedTags": array of strings
- "likelyRole": string
- "confidence": number (0 to 1)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Enrichment Error:", error);
    return res.json({
      industry: "Technology",
      estimatedSize: "100-500 employees",
      location: "United States",
      suggestedTags: ["Tech Company", "Growth"],
      likelyRole: "Decision Maker",
      confidence: 0.8,
      fallback: true
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "NexusCRM API Server", timestamp: new Date().toISOString() });
});

// Express + Vite mode setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

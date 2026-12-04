import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // 1. AI Career Path Discovery & Personalized Roadmap Generator
  app.post('/api/advisor/discover', async (req: Request, res: Response) => {
    try {
      const {
        educationLevel = '',
        university = '',
        graduationYear = '',
        targetRole = '',
        interests = [],
        skills = [],
        goalStatement = '',
      } = req.body ?? {};

      if (typeof educationLevel !== 'string' || !educationLevel.trim()) {
        res.status(400).json({ error: 'Please provide your current education level.' });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Analyze this student / job seeker profile and design personalized career recommendations and step-by-step learning roadmaps.

Profile:
- Education: ${educationLevel.slice(0, 120)}
- University / Institution: ${String(university).slice(0, 140) || 'Not specified'}
- Graduation Year: ${String(graduationYear).slice(0, 20) || 'Not specified'}
- Current Target Role: ${String(targetRole).slice(0, 100) || 'Open to suggestions'}
- Interests: ${Array.isArray(interests) ? interests.slice(0, 15).join(', ') : 'Not specified'}
- Current Skills: ${Array.isArray(skills) ? skills.slice(0, 30).join(', ') : 'Beginner / Exploring'}
- Career Goal / Question: ${String(goalStatement).slice(0, 500) || 'Help me find the best tech career path and step-by-step learning roadmap.'}

Return exactly 3 distinct, well-matched career paths tailored to their background, ranked by fit, along with specific technologies, realistic entry-level salary expectations, and a 4-phase learning roadmap for each path.`;

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
          systemInstruction:
            'You are CareerOS Senior Career Advisor, an expert technical career mentor for college students, freshers, and early-career job seekers. Provide practical, realistic, structured guidance.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'A clear 2-3 sentence assessment of the candidate profile and strengths.',
              },
              recommendedPaths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    matchScore: { type: Type.INTEGER },
                    whyItFits: { type: Type.STRING },
                    salaryBand: { type: Type.STRING },
                    coreTechnologies: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    roadmapSteps: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          phase: { type: Type.STRING },
                          title: { type: Type.STRING },
                          duration: { type: Type.STRING },
                          topics: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                        },
                      },
                    },
                  },
                },
              },
              immediateNextSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message = getErrorMessage(err);
      console.error('AI Advisor discover error:', message);
      res.status(500).json({ error: message || 'Failed to generate career discovery plan.' });
    }
  });

  // 2. AI Career Advisor Multi-Turn Chat
  app.post('/api/advisor/chat', async (req: Request, res: Response) => {
    try {
      const { messages = [], userContext = {} } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Conversation messages are required.' });
        return;
      }

      const ai = getGeminiClient();

      const sanitizedHistory = messages.slice(-16).map((m: { role?: string; content?: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content ?? '').slice(0, 2000) }],
      }));

      const lastMsg = sanitizedHistory[sanitizedHistory.length - 1];
      const priorHistory = sanitizedHistory.slice(0, -1);

      const contextSummary = [
        userContext.displayName ? `Name: ${String(userContext.displayName).slice(0, 80)}` : '',
        userContext.educationLevel ? `Education: ${String(userContext.educationLevel).slice(0, 100)}` : '',
        userContext.targetRole ? `Target Role: ${String(userContext.targetRole).slice(0, 100)}` : '',
        Array.isArray(userContext.skills) && userContext.skills.length
          ? `Skills: ${userContext.skills.slice(0, 20).join(', ')}`
          : '',
        Array.isArray(userContext.interests) && userContext.interests.length
          ? `Interests: ${userContext.interests.slice(0, 12).join(', ')}`
          : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const chat = ai.chats.create({
        model: MODEL_ID,
        history: priorHistory,
        config: {
          systemInstruction: `You are CareerOS AI Career Advisor, a practical, encouraging, senior industry mentor helping college students, freshers, and job seekers.
User Profile Context: ${contextSummary || 'Early-career student exploring tech roles.'}
Guidelines:
- Give concrete, step-by-step, actionable guidance (specific technologies, project ideas, interview prep tactics, resume improvements).
- When asked about career paths, compare options clearly with required skills, difficulty, and timelines.
- Keep responses structured with clean short paragraphs and bulleted action steps so they are easy to read inside a workspace.`,
        },
      });

      const response = await chat.sendMessage({
        message: lastMsg.parts[0].text,
      });

      res.json({ reply: response.text ?? '' });
    } catch (err) {
      const message = getErrorMessage(err);
      console.error('AI Advisor chat error:', message);
      res.status(500).json({ error: message || 'Failed to get advisor response.' });
    }
  });

  // 3. AI Resume Summary & Impact Polish
  app.post('/api/resume/enhance', async (req: Request, res: Response) => {
    try {
      const { targetRole = '', summary = '', skills = [], experienceSummary = '' } = req.body ?? {};
      if (typeof targetRole !== 'string' || !targetRole.trim()) {
        res.status(400).json({ error: 'Target role is required to tailor resume copy.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Rewrite and strengthen this candidate's resume professional summary and suggest 3 concise, quantified ATS-ready resume bullet points for a ${targetRole.slice(0, 100)} role.

Current Summary: ${String(summary).slice(0, 1000) || 'Recent graduate seeking entry-level role.'}
Skills: ${Array.isArray(skills) ? skills.slice(0, 25).join(', ') : ''}
Experience / Project Notes: ${String(experienceSummary).slice(0, 1000) || 'Academic & personal projects'}`,
        config: {
          systemInstruction:
            'You are a technical recruiter and resume writer. Write crisp, honest, ATS-optimized resume copy without fluff or buzzwords.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              enhancedSummary: { type: Type.STRING },
              suggestedBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message = getErrorMessage(err);
      console.error('Resume enhance error:', message);
      res.status(500).json({ error: message || 'Failed to enhance resume content.' });
    }
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});

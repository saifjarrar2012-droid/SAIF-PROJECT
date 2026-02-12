
import { GoogleGenAI, Type } from "@google/genai";
import { MatchAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeMatchVideo = async (base64Video: string, mimeType: string): Promise<MatchAnalysis> => {
  const model = 'gemini-3-pro-preview';
  
  const prompt = `
    Act as a Surgical AI Boxing Judge for Elite Amateur (AIBA) Youth (U16) Tournaments. 
    Analyze the provided footage with frame-level technical precision. 
    
    ACCURACY REQUIREMENTS:
    1. Punch Accuracy: Differentiate between "Clean Landed" (contact with head/torso target zones) vs "Blocked/Parried".
    2. Biomechanical Audit: Evaluate stance stability, lead-hand positioning, and shoulder rotation during strikes.
    3. Technical Dominance: Note ring generalship—who controls the center and who is forced to the ropes.

    OUTPUT FORMAT:
    Provide a hyper-structured JSON report. 
    - Divide the bout into specific technical segments.
    - Be brutal and precise in technical ratings (0-100).
    - Safety Audit must be absolute: check for illegal 'rabbit punches', 'low blows', or 'head-butts'.
    
    Ensure all fields in the schema are populated with factual data derived from the video.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Video,
                mimeType: mimeType
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 12000 },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            boutId: { type: Type.STRING },
            tournamentStandard: { type: Type.STRING },
            matchSummary: { type: Type.STRING },
            fighterA: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                corner: { type: Type.STRING },
                totalPoints: { type: Type.NUMBER },
                punchStats: {
                  type: Type.OBJECT,
                  properties: {
                    jabs: { type: Type.NUMBER },
                    powerPunches: { type: Type.NUMBER },
                    combinations: { type: Type.NUMBER }
                  },
                  required: ["jabs", "powerPunches", "combinations"]
                },
                technicalRating: { type: Type.NUMBER },
                defenseRating: { type: Type.NUMBER },
                staminaRating: { type: Type.NUMBER },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["name", "corner", "totalPoints", "punchStats", "technicalRating", "defenseRating", "staminaRating", "highlights"]
            },
            fighterB: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                corner: { type: Type.STRING },
                totalPoints: { type: Type.NUMBER },
                punchStats: {
                  type: Type.OBJECT,
                  properties: {
                    jabs: { type: Type.NUMBER },
                    powerPunches: { type: Type.NUMBER },
                    combinations: { type: Type.NUMBER }
                  },
                  required: ["jabs", "powerPunches", "combinations"]
                },
                technicalRating: { type: Type.NUMBER },
                defenseRating: { type: Type.NUMBER },
                staminaRating: { type: Type.NUMBER },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["name", "corner", "totalPoints", "punchStats", "technicalRating", "defenseRating", "staminaRating", "highlights"]
            },
            roundByRound: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  round: { type: Type.NUMBER },
                  fighterA: { type: Type.NUMBER },
                  fighterB: { type: Type.NUMBER },
                  justification: { type: Type.STRING }
                },
                required: ["round", "fighterA", "fighterB", "justification"]
              }
            },
            finalVerdict: { type: Type.STRING },
            refereeNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
            safetyChecklist: {
              type: Type.OBJECT,
              properties: {
                headgearSecure: { type: Type.BOOLEAN },
                fairPlayObserved: { type: Type.BOOLEAN },
                excessiveClinches: { type: Type.BOOLEAN },
                standingCountsNeeded: { type: Type.BOOLEAN }
              },
              required: ["headgearSecure", "fairPlayObserved", "excessiveClinches", "standingCountsNeeded"]
            }
          },
          required: ["boutId", "tournamentStandard", "matchSummary", "fighterA", "fighterB", "roundByRound", "finalVerdict", "refereeNotes", "safetyChecklist"]
        }
      }
    });

    if (!response.text) throw new Error("Judging system failed to initialize verdict.");
    return JSON.parse(response.text.trim()) as MatchAnalysis;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

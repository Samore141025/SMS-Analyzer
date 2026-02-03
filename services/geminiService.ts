
import { GoogleGenAI, Type } from "@google/genai";
import { RiskCategory, AnalysisResult, GroundingSource } from "../types";

const API_KEY = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `You are an elite Cyber-Forensics Assistant specialized in Smishing (SMS Phishing) detection. 
Your goal is to provide accurate, consistent risk assessments while minimizing false positives.

CRITICAL LOGIC:
1. FALSE POSITIVE PREVENTION: Do not mark legitimate transactional messages (e.g., OTPs, delivery updates from known short-codes) as High Risk unless they contain suspicious URLs or non-standard sender patterns.
2. CATEGORY DISTINCTION:
   - SAFE (0-30): Normal language, no links, or verified transactional patterns.
   - SUSPICIOUS (31-70): Unsolicited marketing, unusual urgency, vague links, or non-corporate sender IDs.
   - HIGH RISK (71-100): Impersonation of Banks/Gov, shortened URLs (bit.ly, tinyurl), threats of account closure, requests for PII/Passwords, or reported scam numbers.

CLASSIFICATION RULES:
- Score 0-30: Category "Safe"
- Score 31-70: Category "Suspicious"
- Score 71-100: Category "High Risk"

Use Google Search to cross-reference sender IDs and URLs against known threat databases.
Keep explanations forensic, objective, and brief.`;

export const analyzeImageDirectly = async (base64Image: string): Promise<AnalysisResult> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Perform immediate forensic analysis on this SMS screenshot.
  1. Extract Sender Identity and Message Body.
  2. Search for any reports of this number or content online to identify known scam campaigns.
  3. Calculate Risk Score (0-100) and assign Category strictly based on the forensic evidence.
  4. Perform Link Audit on any extracted URLs.
  Return strictly valid JSON.`;

  const imagePart = {
    inlineData: {
      mimeType: "image/png",
      data: base64Image.split(',')[1] || base64Image
    }
  };

  const response = await ai.models.generateContent({
    model,
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.1,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.STRING },
          message: { type: Type.STRING },
          riskScore: { type: Type.NUMBER },
          category: { type: Type.STRING, enum: ["Safe", "Suspicious", "High Risk"] },
          explanation: { type: Type.STRING },
          linkAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                url: { type: Type.STRING },
                risk: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                reason: { type: Type.STRING }
              }
            }
          },
          numberRisk: { type: Type.STRING },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["number", "message", "riskScore", "category", "explanation", "linkAnalysis", "numberRisk", "recommendations"]
      }
    }
  });

  const rawJson = JSON.parse(response.text || "{}");
  const grounding = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "Search Reference",
    uri: chunk.web?.uri || ""
  })).filter((c: any) => c.uri) || [];
  
  return {
    ...rawJson,
    id: crypto.randomUUID(),
    senderNumber: rawJson.number || "Unknown Sender",
    message: rawJson.message || "No text identified",
    timestamp: new Date().toLocaleString(),
    // Enforce score-category consistency
    category: rawJson.riskScore <= 30 ? RiskCategory.SAFE : rawJson.riskScore <= 70 ? RiskCategory.SUSPICIOUS : RiskCategory.HIGH_RISK,
    groundingSources: grounding
  } as AnalysisResult;
};

export const analyzeSMS = async (number: string, message: string): Promise<AnalysisResult> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Forensic Audit Request:
  Sender Identity: ${number}
  Message Content: "${message}"
  Search for this sender and similar message templates in recent global fraud datasets.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.1,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskScore: { type: Type.NUMBER },
          category: { type: Type.STRING, enum: ["Safe", "Suspicious", "High Risk"] },
          explanation: { type: Type.STRING },
          linkAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                url: { type: Type.STRING },
                risk: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                reason: { type: Type.STRING }
              }
            }
          },
          numberRisk: { type: Type.STRING },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["riskScore", "category", "explanation", "linkAnalysis", "numberRisk", "recommendations"]
      }
    }
  });

  const rawJson = JSON.parse(response.text || "{}");
  const grounding = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "Search Reference",
    uri: chunk.web?.uri || ""
  })).filter((c: any) => c.uri) || [];
  
  return {
    ...rawJson,
    id: crypto.randomUUID(),
    senderNumber: number,
    message: message,
    timestamp: new Date().toLocaleString(),
    category: rawJson.riskScore <= 30 ? RiskCategory.SAFE : rawJson.riskScore <= 70 ? RiskCategory.SUSPICIOUS : RiskCategory.HIGH_RISK,
    groundingSources: grounding
  } as AnalysisResult;
};

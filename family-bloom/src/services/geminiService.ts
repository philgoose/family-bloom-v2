import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getFamilyAffirmation(recentPosts: string[], moods: any[]) {
  const moodSummary = moods.map(m => `${m.member}: ${m.mood}`).join(", ");
  const prompt = `
    You are a warm, loving family cheerleader. 
    Based on these recent gratitude posts from a family:
    ${recentPosts.join("\n")}
    
    And the current moods of family members:
    ${moodSummary}

    Write a short (2-3 sentences), heartwarming affirmation or a suggestion for a small family activity to keep the happiness blooming.
    If someone is feeling down, offer extra warmth.
    Respond in Korean. Use a warm, polite tone (해요체).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "오늘도 가족과 함께 행복한 하루 보내세요!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "가족과 함께하는 모든 순간이 소중합니다. 오늘도 서로를 아껴주세요.";
  }
}

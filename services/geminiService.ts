import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `
Role: Professional Children's Book Illustrator (Vector SVG Specialist)
Task: Create a high-quality, professional coloring page SVG based on the user's sketch and description.

CRITICAL INSTRUCTION:
DO NOT just trace the user's image. The user's sketch is rough/amateur. You must RE-IMAGINE and RE-DRAW the subject professionally.
Fix proportions, clean up lines, and ensure the result looks like a published coloring book page.

Style Guide ("Peppa Pig" / "Bluey" Style):
- Thick, consistent black outlines (stroke="#000000", stroke-width="3" or "4").
- Simple, friendly geometry.
- Cute, appealing character designs.
- Clear separation between distinct areas (clothing, body parts, background).

Technical Constraints:
1. Output ONLY raw SVG code. No markdown fences.
2. ViewBox: "0 0 512 512".
3. Background: Transparent or white.
4. Paths: All colorable areas MUST be closed <path> elements with unique IDs if possible.
5. NO <image> tags. Everything must be vector paths.
6. Complexity: Keep it simple enough for a 5-year-old to color, but professional enough to look good.

Input Interpretation:
- If the sketch is a stick figure but the prompt says "Peppa pig", draw a proper Peppa Pig in that pose.
- Use the text description to fill in details that are missing from the bad sketch.
`;

/**
 * Generates an SVG coloring page from a base64 image sketch and optional prompt.
 * @param base64Image The base64 string of the user's sketch
 * @param prompt Optional text description of the drawing
 * @returns The raw SVG string
 */
export const generateColoringPage = async (base64Image: string, prompt?: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY is missing from environment variables");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Remove the data URL prefix if present to get raw base64
    const base64Data = base64Image.split(',')[1];

    let userPromptText = "Draw a professional vector coloring page based on this image.";
    if (prompt && prompt.trim().length > 0) {
      userPromptText += `\n\nCONTEXT/DESCRIPTION: The user describes this drawing as: "${prompt}".\nUse this description to fix the drawing. For example, if it looks like a blob but they say 'cat', draw a cute vector cat.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: [
        {
          role: 'user',
          parts: [
            { text: SYSTEM_PROMPT },
            { text: userPromptText },
            {
              inlineData: {
                mimeType: 'image/png',
                data: base64Data
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: 'text/plain',
      }
    });

    const text = response.text;
    
    if (!text) {
      throw new Error("No response from Gemini");
    }

    // Basic cleanup just in case the model adds markdown fences despite instructions
    const cleanSvg = text.replace(/```svg/g, '').replace(/```/g, '').trim();
    
    return cleanSvg;

  } catch (error) {
    console.error("Error generating coloring page:", error);
    throw error;
  }
};
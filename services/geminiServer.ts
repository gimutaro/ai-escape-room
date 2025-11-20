import { GoogleGenAI, Schema, Type } from '@google/genai';

const modelId = 'gemini-2.5-flash';
const apiKey = process.env.API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const fallbackRiddle = (code: string) => `コード: ${code}`;

export const generateServerRiddle = async (code: string): Promise<string> => {
  if (!ai) {
    return fallbackRiddle(code);
  }

  try {
    const prompt = `
あなたは脱出ゲーム用の謎を作るAIです。金庫を開けるための秘密コードは "${code}" です。
- 答えはどこかの 4 桁の数字になるようにしてください。
- 謎の本文にコードそのものは直接含めないでください。
- 2〜3 行で簡潔に。
- トーン: サイバーパンク、ミステリアス、AI っぽい雰囲気。
- 出力は JSON で { "riddle": "<謎>" } として返してください。
言語は日本語です。`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riddle: { type: Type.STRING },
          },
          required: ['riddle'],
        } as Schema,
      },
    });

    const json = JSON.parse(response.text || '{}');
    return json.riddle || fallbackRiddle(code);
  } catch (error) {
    console.error('Error generating riddle:', error);
    return fallbackRiddle(code);
  }
};

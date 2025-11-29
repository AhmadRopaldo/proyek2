import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, AiRecommendation, AiAnalysisResult } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelId = "gemini-2.5-flash";

export const startChatSession = (context: string) => {
  return ai.chats.create({
    model: modelId,
    config: {
      systemInstruction: context,
    },
  });
};

export const analyzeWasteImage = async (base64Image: string): Promise<AiAnalysisResult | string> => {
  // Clean base64 string if needed
  const base64Data = base64Image.includes('base64,') 
    ? base64Image.split('base64,')[1] 
    : base64Image;

  const prompt = `
    Bertindak sebagai "SoAiL Bio-Sponge Analyzer & Climate Engineer".
    Analisis gambar limbah organik ini untuk kelayakan "Bio-Sponge Fertilizer" dengan fitur adaptasi iklim.
    
    Output WAJIB dalam format JSON raw berikut:
    {
      "suitability": "Suitable" atau "Not Suitable",
      "composition": {
        "carbon": number (%),
        "nitrogen": number (%),
        "moisture": number (%),
        "fiber": number (%)
      },
      "cnRatioEstimate": number,
      "waterRetentionPotential": string (Deskriptif, misal "High Sponge Effect"),
      "recommendations": [string array, max 3 saran],
      "bioSpongeAnalysis": {
         "formula": string (Resep bahan tambahan, misal "Tambah 30% cocopeat"),
         "waterRetentionEst": string (Estimasi akhir),
         "stabilityWarning": string (Peringatan risiko),
         "adjustments": string (Langkah koreksi),
         "grade": "Low" | "Medium" | "High" (Bio-Sponge Grade),
         "waterRetention": {
            "before": string (Est % retensi awal, misal "20%"),
            "after": string (Est % retensi setelah optimasi, misal "60%"),
            "analysis": string (Penjelasan singkat faktor serat/porositas)
         },
         "processingGuide": [
            {"phase": "Rapid Boost (Day 1-7)", "action": "Turn pile every 24h, keep moist"},
            {"phase": "Maturation (Day 14)", "action": "Reduce turning, add bio-activator"}
         ],
         "climateStrategy": string (Saran adaptasi jika cuaca Panas/Hujan, misal "Tutup terpal jika hujan lebat")
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    if (response.text) {
      try {
        return JSON.parse(response.text) as AiAnalysisResult;
      } catch (e) {
        console.error("JSON Parse Error", e);
        return response.text; // Fallback to string if JSON fails
      }
    }
    return "Analisis gambar tidak tersedia.";
  } catch (error) {
    console.error("Image Analysis Error:", error);
    return "Gagal melakukan analisis AI pada gambar.";
  }
};

export const getCompostAdvice = async (
  sensorData: SensorData,
  weatherCondition: string,
  wasteContext: string
): Promise<AiRecommendation> => {
  
  const prompt = `
    Anda adalah "SoAiL Core Engine", ahli rekayasa tanah.
    Data Sensor: Suhu ${sensorData.temperature}C, Kelembaban ${sensorData.moisture}%, pH ${sensorData.ph}, Gas ${sensorData.gas}ppm.
    Cuaca: ${weatherCondition}.
    Input: ${wasteContext}.

    Berikan rekomendasi Bio-Sponge Fertilizer adaptif iklim.
    Format JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ["optimal", "warning", "critical"] },
            action: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            adjustment: { type: Type.STRING }
          },
          required: ["status", "action", "reasoning", "adjustment"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AiRecommendation;
    }
    throw new Error("Empty response");
  } catch (error) {
    return {
      status: "warning",
      action: "Analisis Manual",
      reasoning: "AI sedang offline.",
      adjustment: "Cek parameter secara manual."
    };
  }
};
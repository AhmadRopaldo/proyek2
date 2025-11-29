import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, User, Sparkles, Activity } from 'lucide-react';
import { startChatSession } from '../services/gemini';
import { SensorData, WasteLog } from '../types';
import { Chat, GenerateContentResponse } from "@google/genai";

interface AiAdvisorProps {
  sensorData: SensorData;
  weather: string;
  recentLogs: WasteLog[];
  selectedLog?: WasteLog | null;
}

interface Message {
  id: number;
  role: 'user' | 'model';
  text: string;
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({ sensorData, weather, recentLogs, selectedLog }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'model',
      text: 'Halo! Saya SoAiL, core engine untuk rekayasa tanah dan kompos bio-sponge. Saya siap membantu analisis retensi air, adaptasi iklim, dan masalah kompos Anda. Apa yang ingin Anda konsultasikan?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle Selected Log ("Engineering Advisor Page" simulation)
  useEffect(() => {
    if (selectedLog && selectedLog.analysis) {
        const analysis = selectedLog.analysis;
        const bioSponge = analysis.bioSpongeAnalysis;
        
        // Construct the detailed Engineering Report including Climate & Retention Analysis
        const report = `
📊 **ENGINEERING ADVISOR REPORT**
ID: ${selectedLog.id.slice(-4)} | ${new Date(selectedLog.date).toLocaleTimeString()}

**Bio-Sponge Builder (Grade: ${bioSponge.grade || 'N/A'}):**
• Formula: ${bioSponge.formula}
• Retention Goal: ${bioSponge.waterRetentionEst}
• Guide:
${bioSponge.processingGuide?.map(pg => `  - ${pg.phase}: ${pg.action}`).join('\n') || '  - Data guide tidak tersedia'}

**💧 Water-Retention Analyzer:**
• Before: ${bioSponge.waterRetention?.before || 'N/A'} -> After: ${bioSponge.waterRetention?.after || 'N/A'}
• Note: ${bioSponge.waterRetention?.analysis || 'Optimalkan porositas.'}

**🌍 Climate-Adaptive Strategy:**
• Weather: ${weather}
• Action: ${bioSponge.climateStrategy || 'Jaga kelembaban standar.'}

**Composition:**
• C/N Ratio: ${analysis.cnRatioEstimate} : 1
• C: ${analysis.composition.carbon}% | N: ${analysis.composition.nitrogen}%
• Moisture: ${analysis.composition.moisture}%

**Recommendations:**
${analysis.recommendations.map(r => `• ${r}`).join('\n')}

**Stability Warning:**
⚠️ ${bioSponge.stabilityWarning}
        `.trim();

        // Add to chat as a model message
        setMessages(prev => [
            ...prev,
            { id: Date.now(), role: 'model', text: report }
        ]);
    }
  }, [selectedLog, weather]);

  // Initialize Chat with Context
  useEffect(() => {
    const initChat = async () => {
      // Create context string from props
      const logsContext = recentLogs.slice(0, 3).map(log => 
        `- [${new Date(log.date).toLocaleDateString()}] ${log.type === 'green' ? 'Hijau' : 'Coklat'} (${log.weight}kg): ${log.notes || '-'}`
      ).join('\n');

      const systemPrompt = `
        Anda adalah "Waste-to-SoAiL Core AI Engine".
        Jangan pernah menyarankan perubahan antarmuka (UI). Bekerjalah di latar belakang.
        
        KEMAMPUAN UTAMA ANDA:
        1. **Real-Time Waste Scanner:** Memahami data visual limbah (tekstur, warna, struktur).
        2. **Bio-Sponge Fertilizer Builder:** Memberikan resep pupuk Grade A dengan panduan langkah per langkah.
        3. **Climate-Adaptive Recommendation:** Selalu sesuaikan saran dengan cuaca (${weather}).
        4. **Water-Retention Analyzer:** Bandingkan retensi air Before vs After.
        5. **Compost Troubleshooter:** Mendiagnosa bau, hama, dan suhu.

        KONTEKS DATA SENSOR SAAT INI:
        - Suhu Tumpukan: ${sensorData.temperature}°C
        - Kelembaban: ${sensorData.moisture}%
        - pH: ${sensorData.ph}
        - Gas: ${sensorData.gas} ppm
        - Cuaca Luar: ${weather}
        
        RIWAYAT INPUT LIMBAH USER:
        ${logsContext}

        FORMAT RESPON DEFAULT:
        1. **Ringkasan:** (Overview singkat)
        2. **Analisis Detail:** (Pecahan masalah, kondisi sensor, atau kualitas limbah)
        3. **Rekomendasi Adaptif:** (Langkah konkret yang disesuaikan iklim)
        4. **Catatan Sains:** (Penjelasan singkat tentang mikroba atau retensi air)
        
        Gaya bahasa: Ramah, Cerdas, Ahli Agronomi, Berbahasa Indonesia.
      `;

      try {
        if (!process.env.API_KEY) {
            console.warn("API Key missing for chat");
            return;
        }
        chatSessionRef.current = startChatSession(systemPrompt);
      } catch (e) {
        console.error("Failed to init chat", e);
      }
    };

    initChat();
  }, [sensorData, weather, recentLogs]);

  const handleSend = async () => {
    if (!input.trim() || !chatSessionRef.current) return;

    const userMsg: Message = { id: Date.now(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const result: GenerateContentResponse = await chatSessionRef.current.sendMessage({ message: userMsg.text });
      const responseText = result.text || "Maaf, saya sedang mengalami gangguan koneksi ke core engine.";
      
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'model',
        text: responseText
      }]);
    } catch (error) {
      console.error("Chat Error", error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'model',
        text: "Maaf, terjadi kesalahan saat memproses data sensor dan input Anda."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] relative">
      <header className="flex items-center gap-3 mb-4 flex-shrink-0">
        <div className="bg-emerald-100 p-2 rounded-full">
            <Bot size={24} className="text-emerald-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-stone-800">SoAiL Chat</h2>
          <p className="text-stone-500 text-sm">Advisor Rekayasa Tanah & Iklim</p>
        </div>
      </header>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4 custom-scrollbar">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isReport = msg.text.includes('ENGINEERING ADVISOR REPORT');
          
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] rounded-2xl p-4 shadow-sm ${
                isUser 
                  ? 'bg-emerald-600 text-white rounded-br-sm' 
                  : isReport 
                    ? 'bg-stone-800 text-emerald-50 border border-stone-700 rounded-bl-sm font-mono'
                    : 'bg-white border border-stone-200 text-stone-700 rounded-bl-sm'
              }`}>
                {!isUser && (
                  <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-emerald-600 uppercase tracking-wide border-b border-stone-100 pb-1">
                    {isReport ? <Activity size={12} className="text-emerald-400" /> : <Sparkles size={12} />} 
                    {isReport ? 'Engineering Report' : 'SoAiL Core Engine'}
                  </div>
                )}
                <div className={`text-sm leading-relaxed whitespace-pre-wrap ${isReport ? 'text-xs' : 'font-sans'}`}>
                    {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm p-4 shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce delay-150"></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="mt-2 relative flex-shrink-0">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2 items-center bg-white p-2 rounded-full shadow-lg border border-stone-200"
        >
          <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 flex-shrink-0">
            <User size={20} />
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya Advisor SoAiL..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-stone-800 placeholder-stone-400 ml-2"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              input.trim() 
                ? 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95' 
                : 'bg-stone-200 text-stone-400'
            }`}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};
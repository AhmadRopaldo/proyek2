import React, { useState, useRef, useEffect } from 'react';
import { Scale, Save, Camera, Image as ImageIcon, X, CheckCircle, RefreshCcw, ScanLine, Sparkles } from 'lucide-react';
import { WasteLog, AiAnalysisResult } from '../types';
import { analyzeWasteImage } from '../services/gemini';

interface WasteInputProps {
  onSave: (log: Omit<WasteLog, 'id' | 'date'>) => void;
}

export const WasteInput: React.FC<WasteInputProps> = ({ onSave }) => {
  const [type, setType] = useState<'green' | 'brown'>('green');
  const [weight, setWeight] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [analysisResult, setAnalysisResult] = useState<AiAnalysisResult | null>(null);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera when component unmounts or scanning stops
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // AI Analysis Effect
  useEffect(() => {
    const runAnalysis = async () => {
      if (photo && !analysisResult && !isAnalyzing) {
        setIsAnalyzing(true);
        // Temporary loading state
        setNotes("🤖 SoAiL AI sedang menganalisis komposisi limbah, tekstur, dan potensi bio-sponge...");
        
        const result = await analyzeWasteImage(photo);
        
        if (typeof result === 'object') {
          setAnalysisResult(result);
          // Format a string summary for the notes field display
          const summary = `[${result.suitability}] C:${result.composition.carbon}% N:${result.composition.nitrogen}% Moist:${result.composition.moisture}%\nSaran: ${result.recommendations[0]}`;
          setNotes(summary);
          
          // Heuristic type selection based on AI result
          if (result.composition.carbon > result.composition.nitrogen) {
             setType('brown');
          } else {
             setType('green');
          }
        } else {
          // Fallback if string returned
          setNotes(result);
        }
        
        setIsAnalyzing(false);
      }
    };

    if (photo) {
      runAnalysis();
    }
  }, [photo]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        setAnalysisResult(null); // Reset analysis for new photo
      };
      reader.readAsDataURL(file);
    }
  };

  const startScanner = async () => {
    try {
      setIsScanning(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied or not available", err);
      // Fallback to file input if camera fails
      setIsScanning(false);
      fileInputRef.current?.click();
    }
  };

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhoto(dataUrl);
        setAnalysisResult(null); // Reset for new capture
        stopScanner();
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSave = () => {
    // 1. Validate Form
    if (!weight || !photo) return; 
    
    // 2. Show success popup
    setShowSuccess(true);

    // 3. Save Data (Combine Inputs + AI Analysis) and Redirect
    setTimeout(() => {
      onSave({
        type,
        weight: parseFloat(weight),
        notes,
        photo, // Base64 String
        analysis: analysisResult || undefined // Structured AI Data
      });
    }, 2000);
  };
  
  return (
    <div className="space-y-6 pb-24 relative">
      {/* Full Screen Live Scanner Overlay */}
      {isScanning && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col animate-fadeIn">
          {/* Live Video Feed */}
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="absolute inset-0 w-full h-full object-cover" 
          />
          
          {/* Overlay UI */}
          <div className="relative z-10 flex flex-col h-full justify-between p-6">
            <div className="flex justify-between items-start pt-4">
               <button 
                 onClick={stopScanner} 
                 className="text-white bg-black/20 p-2 rounded-full backdrop-blur-md hover:bg-black/40 transition-all"
               >
                 <span className="flex items-center gap-2 text-sm font-medium px-2">
                   <X size={20} /> Kembali
                 </span>
               </button>
            </div>
            
            {/* Center Scan Frame & Instruction */}
            <div className="flex-1 flex flex-col items-center justify-center pointer-events-none">
               <div className="w-64 h-64 relative">
                  {/* White Corner Markers */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white -mt-1 -ml-1 rounded-tl-xl shadow-sm"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white -mt-1 -mr-1 rounded-tr-xl shadow-sm"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white -mb-1 -ml-1 rounded-bl-xl shadow-sm"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white -mb-1 -mr-1 rounded-br-xl shadow-sm"></div>
                  
                  {/* Scanning Animation Line */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-scan-down"></div>
               </div>
               
               <p className="text-white font-medium mt-8 bg-black/40 px-6 py-2 rounded-full backdrop-blur-md border border-white/10 text-sm">
                 Arahkan ke Limbah Pangan
               </p>
            </div>

            {/* Capture Button Area */}
            <div className="flex justify-center pb-12">
               <button 
                 onClick={capturePhoto} 
                 className="w-20 h-20 rounded-full border-4 border-white/80 flex items-center justify-center bg-transparent active:scale-90 transition-transform shadow-lg"
               >
                  <div className="w-16 h-16 bg-white rounded-full shadow-inner"></div>
               </button>
            </div>
          </div>
        </div>
      )}

      <header className="mb-2">
        <h2 className="text-2xl font-bold text-stone-800">Input Sampah</h2>
        <p className="text-stone-500 text-sm">Catat penambahan material ke komposter</p>
      </header>

      <div className="space-y-6">
        {/* Type Selection */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-stone-700">Jenis Material</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setType('green')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${
                type === 'green' 
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                  : 'border-stone-200 bg-white text-stone-400'
              }`}
            >
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">🥬</div>
              <span className="font-semibold">Hijau (Nitrogen)</span>
              <span className="text-[10px] opacity-70">Sayur, Buah, Rumput</span>
            </button>
            <button
              onClick={() => setType('brown')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${
                type === 'brown' 
                  ? 'border-amber-500 bg-amber-50 text-amber-700' 
                  : 'border-stone-200 bg-white text-stone-400'
              }`}
            >
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-2xl">🍂</div>
              <span className="font-semibold">Coklat (Karbon)</span>
              <span className="text-[10px] opacity-70">Daun Kering, Kertas</span>
            </button>
          </div>
        </div>

        {/* Photo Input (Trigger Scanner) */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-stone-700 flex items-center justify-between">
            <span>Foto Material (Wajib)</span>
            {isAnalyzing && (
               <span className="text-xs text-emerald-600 flex items-center gap-1 animate-pulse">
                 <Sparkles size={12} /> Analisis AI Berjalan
               </span>
            )}
          </label>
          {/* Hidden File Input for fallback or gallery, forced to environment (rear) camera */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="image/*"
            capture="environment"
            className="hidden" 
          />
          
          {photo ? (
            <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-sm group bg-black">
              <img src={photo} alt="Material Preview" className="w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                 <button 
                  onClick={startScanner}
                  className="bg-white/20 backdrop-blur-md text-white border border-white/40 px-4 py-2 rounded-full shadow-lg hover:bg-white/30 transition-all active:scale-95 flex items-center gap-2"
                 >
                   <RefreshCcw size={16} />
                   <span className="text-sm font-medium">Retake</span>
                 </button>
              </div>
            </div>
          ) : (
            <div 
              onClick={startScanner}
              className="w-full h-32 rounded-xl bg-stone-50 border-2 border-dashed border-stone-300 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer text-stone-400 hover:text-emerald-600 active:scale-95 group"
            >
              <div className="flex gap-4">
                <div className="bg-white p-3 rounded-full shadow-sm group-hover:shadow-md transition-all">
                   <ScanLine size={24} className="text-emerald-500" />
                </div>
              </div>
              <span className="text-xs font-semibold">Pindai Limbah (Kamera)</span>
            </div>
          )}
        </div>

        {/* Weight Input */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <label className="text-sm font-medium text-stone-700 mb-4 block">Berat Material</label>
          <div className="flex items-center justify-center gap-4">
            <Scale size={32} className="text-stone-300" />
            <input 
              type="number" 
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="0.0"
              step="0.1"
              className="text-5xl font-bold text-stone-800 w-32 text-center border-b-2 border-stone-200 focus:border-emerald-500 focus:outline-none bg-transparent placeholder-stone-200"
            />
            <span className="text-xl font-medium text-stone-400 self-end mb-2">kg</span>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-stone-700">Catatan & Analisis AI</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-4 rounded-xl bg-white border border-stone-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none text-sm leading-relaxed"
            rows={4}
            placeholder="Analisis AI akan muncul di sini setelah foto diambil..."
          />
        </div>

        {/* Simpan Button */}
        <button 
          onClick={handleSave}
          disabled={!weight || !photo || showSuccess || isAnalyzing}
          className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all shadow-lg active:scale-95 transform ${
            weight && photo && !isAnalyzing
              ? 'bg-stone-900 text-white hover:bg-black' 
              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
          }`}
        >
          <Save size={20} />
          <span>{isAnalyzing ? 'Sedang Menganalisis...' : 'Simpan Data'}</span>
        </button>
      </div>

      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 flex flex-col items-center animate-bounce-slow max-w-sm w-full">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-lg font-bold text-stone-800 text-center">Data berhasil ditambahkan</h3>
            <p className="text-stone-500 text-sm text-center mt-1">Mengalihkan ke dashboard...</p>
          </div>
        </div>
      )}
    </div>
  );
};
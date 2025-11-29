import React, { useState } from 'react';
import { CloudRain, Wind, ThermometerSun, AlertCircle, Leaf, Archive, Clock, ChevronRight, Droplets, Trash2, CheckCircle } from 'lucide-react';
import { SensorData, AiRecommendation, WasteLog } from '../types';

interface DashboardProps {
  sensors: SensorData;
  weather: string;
  aiStatus: AiRecommendation | null;
  recentLogs: WasteLog[];
  onLogClick: (log: WasteLog) => void;
  onDeleteLog: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ sensors, weather, aiStatus, recentLogs, onLogClick, onDeleteLog }) => {
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onDeleteLog(id);
    setShowDeleteSuccess(true);
    setTimeout(() => setShowDeleteSuccess(false), 2000);
  };

  return (
    <div className="space-y-6 pb-24 relative">
      {/* Delete Success Popup */}
      {showDeleteSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-transparent pointer-events-none">
          <div className="bg-stone-800 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 animate-bounce-slow">
            <CheckCircle size={18} className="text-emerald-400" />
            <span className="font-medium text-sm">Data berhasil dihapus.</span>
          </div>
        </div>
      )}

      {/* Header & Weather Banner */}
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-wider">Dashboard</h2>
          <h1 className="text-2xl font-bold text-stone-800">Halo, Eco-Warrior!</h1>
        </div>
        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
          <CloudRain size={12} />
          {weather}
        </div>
      </header>

      {/* Hero Status Card */}
      <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
          <Wind size={150} />
        </div>
        
        <div className="relative z-10">
          <p className="text-emerald-100 text-sm mb-1">Status Fermentasi</p>
          <h3 className="text-3xl font-bold mb-4">Aktif - Fase Termofilik</h3>
          
          <div className="flex gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <ThermometerSun size={16} className="text-yellow-300" />
                <span className="text-xs font-medium text-emerald-50">Suhu Inti</span>
              </div>
              <p className="text-xl font-bold">{sensors.temperature}°C</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Wind size={16} className="text-blue-300" />
                <span className="text-xs font-medium text-emerald-50">Kadar Gas</span>
              </div>
              <p className="text-xl font-bold">{sensors.gas} ppm</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Quick Insight */}
      {aiStatus && (
        <div className={`border-l-4 rounded-r-xl p-4 shadow-sm bg-white ${
          aiStatus.status === 'optimal' ? 'border-emerald-500' : 
          aiStatus.status === 'warning' ? 'border-yellow-500' : 'border-red-500'
        }`}>
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-stone-800 flex items-center gap-2">
              <span className="text-xs bg-stone-100 px-2 py-0.5 rounded text-stone-500">SoAiI Insight</span>
            </h4>
            {aiStatus.status !== 'optimal' && <AlertCircle size={16} className="text-yellow-500" />}
          </div>
          <p className="text-stone-600 text-sm mb-2">{aiStatus.reasoning}</p>
          <p className="text-xs font-semibold text-stone-900">Saran: {aiStatus.action}</p>
        </div>
      )}

      {/* Activity Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
          <p className="text-stone-400 text-xs mb-1">Sampah Terolah</p>
          <p className="text-2xl font-bold text-stone-800">24.5 <span className="text-sm font-normal text-stone-500">kg</span></p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
          <p className="text-stone-400 text-xs mb-1">Estimasi Panen</p>
          <p className="text-2xl font-bold text-emerald-600">12 <span className="text-sm font-normal text-stone-500">Hari</span></p>
        </div>
      </div>

      {/* Recent Log List */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
            <h3 className="font-semibold text-stone-800">Data Input Terbaru</h3>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">Realtime</span>
        </div>
        
        {recentLogs.length === 0 ? (
            <div className="text-center py-8 bg-stone-50 rounded-2xl border border-dashed border-stone-200">
                <p className="text-stone-400 text-sm">Belum ada data input</p>
            </div>
        ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                {recentLogs.map((log) => {
                    const isGreen = log.type === 'green';
                    const hasAnalysis = !!log.analysis;
                    
                    return (
                        <div 
                          key={log.id} 
                          onClick={() => onLogClick(log)}
                          className="bg-white rounded-2xl p-3 shadow-sm border border-stone-100 flex items-start gap-3 cursor-pointer hover:border-emerald-200 transition-colors group relative"
                        >
                            {/* Thumbnail */}
                            <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-stone-100 border border-stone-200 relative">
                                {log.photo ? (
                                    <img src={log.photo} alt={log.type} className="w-full h-full object-cover" />
                                ) : (
                                    <div className={`w-full h-full flex items-center justify-center ${isGreen ? 'bg-green-100 text-green-500' : 'bg-amber-100 text-amber-500'}`}>
                                        {isGreen ? <Leaf size={24} /> : <Archive size={24} />}
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 pr-6">
                                <div className="flex justify-between items-start mb-1">
                                    <div className="flex items-center gap-1.5">
                                        <span className={`w-2 h-2 rounded-full ${isGreen ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                                        <h4 className="font-bold text-stone-800 text-sm capitalize truncate">
                                            {isGreen ? 'Hijau (Nitrogen)' : 'Coklat (Karbon)'}
                                        </h4>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-stone-800 bg-stone-50 px-1.5 py-0.5 rounded border border-stone-200">
                                            {log.weight} kg
                                        </span>
                                    </div>
                                </div>
                                
                                {hasAnalysis ? (
                                  <div className="space-y-1.5 mb-1.5">
                                     {/* Composition & C/N Ratio Row */}
                                     <div className="flex flex-wrap gap-1 text-[10px] font-semibold text-stone-600">
                                       <span className="bg-stone-50 px-1.5 py-0.5 rounded border border-stone-100 text-emerald-700">
                                         C/N: {log.analysis?.cnRatioEstimate}
                                       </span>
                                       <span className="bg-stone-50 px-1.5 py-0.5 rounded border border-stone-100">
                                         C: {log.analysis?.composition.carbon}%
                                       </span>
                                       <span className="bg-stone-50 px-1.5 py-0.5 rounded border border-stone-100">
                                         N: {log.analysis?.composition.nitrogen}%
                                       </span>
                                       <span className="bg-stone-50 px-1.5 py-0.5 rounded border border-stone-100 flex items-center gap-0.5">
                                         <Droplets size={8} /> {log.analysis?.composition.moisture}%
                                       </span>
                                     </div>
                                     
                                     {/* Recommendation & Suitability */}
                                     <div className="flex items-center gap-1.5">
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${log.analysis?.suitability === 'Suitable' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                          {log.analysis?.suitability === 'Suitable' ? 'Cocok' : 'Kurang Cocok'}
                                        </span>
                                        <span className="text-[10px] text-stone-400 truncate flex-1">
                                           • {log.analysis?.recommendations[0]}
                                        </span>
                                     </div>
                                  </div>
                                ) : (
                                  <p className="text-xs text-stone-500 truncate mb-1">
                                      {log.notes || 'Tidak ada catatan'}
                                  </p>
                                )}
                                
                                <div className="flex items-center gap-1 text-[10px] text-stone-400">
                                    <Clock size={10} />
                                    {new Date(log.date).toLocaleString('id-ID', { 
                                        weekday: 'short', 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                    })}
                                </div>
                            </div>
                            
                            {/* Delete Action - Subtle Trash Icon */}
                            <button
                                onClick={(e) => handleDelete(e, log.id)}
                                className="absolute right-2 top-2 p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                title="Hapus Data"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
};
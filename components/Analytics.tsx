import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';
import { Leaf, Award, TrendingUp } from 'lucide-react';

export const Analytics: React.FC = () => {
  const productionData = [
    { name: 'Sen', val: 2.5 },
    { name: 'Sel', val: 3.0 },
    { name: 'Rab', val: 1.8 },
    { name: 'Kam', val: 4.2 },
    { name: 'Jum', val: 2.0 },
    { name: 'Sab', val: 5.5 },
    { name: 'Min', val: 3.2 },
  ];

  const compositionData = [
    { name: 'Hijau', value: 60, color: '#10b981' },
    { name: 'Coklat', value: 40, color: '#d97706' },
  ];

  return (
    <div className="space-y-6 pb-24">
      <header>
        <h2 className="text-2xl font-bold text-stone-800">Dampak Iklim</h2>
        <p className="text-stone-500 text-sm">Kontribusi Anda terhadap lingkungan</p>
      </header>

      {/* Impact Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
                <Leaf size={18} className="text-emerald-600" />
                <span className="text-xs font-bold text-emerald-800 uppercase">CO2 Dicegah</span>
            </div>
            <p className="text-3xl font-bold text-emerald-700">12.5 <span className="text-sm font-normal">kg</span></p>
        </div>
        <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
            <div className="flex items-center gap-2 mb-2">
                <Award size={18} className="text-amber-600" />
                <span className="text-xs font-bold text-amber-800 uppercase">Poin Eco</span>
            </div>
            <p className="text-3xl font-bold text-amber-700">850 <span className="text-sm font-normal">xp</span></p>
        </div>
      </div>

      {/* Weekly Input Chart */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-stone-800">Input Mingguan (kg)</h3>
            <TrendingUp size={16} className="text-stone-400" />
        </div>
        <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productionData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#a8a29e'}} />
                    <Tooltip 
                        cursor={{fill: '#f5f5f4'}}
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'}}
                    />
                    <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                        {productionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 5 ? '#10b981' : '#e5e7eb'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Composition Pie */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100 flex items-center justify-between">
        <div>
            <h3 className="font-semibold text-stone-800 mb-1">Rasio C/N</h3>
            <p className="text-sm text-stone-500 mb-4">Keseimbangan nutrisi</p>
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-xs font-medium">Hijau (Nitrogen) 60%</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-600"></div>
                    <span className="text-xs font-medium">Coklat (Karbon) 40%</span>
                </div>
            </div>
        </div>
        <div className="w-32 h-32 relative">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={compositionData}
                        innerRadius={30}
                        outerRadius={50}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {compositionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            {/* Center Text */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-xs font-bold text-stone-400">Baik</span>
            </div>
        </div>
      </div>
    </div>
  );
};
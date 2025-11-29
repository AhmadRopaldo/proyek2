import React from 'react';
import { SensorData } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { Droplets, Thermometer, FlaskConical, Wind } from 'lucide-react';

interface SensorViewProps {
  data: SensorData;
  history: any[]; // Mock history data
}

export const SensorView: React.FC<SensorViewProps> = ({ data, history }) => {
  
  const MetricCard = ({ title, value, unit, icon: Icon, color, idealRange }: any) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100 relative overflow-hidden">
      <div className={`absolute top-0 right-0 p-3 opacity-10 ${color}`}>
        <Icon size={48} />
      </div>
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <div className={`p-1.5 rounded-lg ${color} bg-opacity-20 text-stone-700`}>
             <Icon size={16} />
          </div>
          <span className="text-xs font-medium text-stone-500 uppercase">{title}</span>
        </div>
        <div className="flex items-end gap-1">
          <span className="text-3xl font-bold text-stone-800">{value}</span>
          <span className="text-sm font-medium text-stone-400 mb-1">{unit}</span>
        </div>
        <div className="mt-2 text-[10px] text-stone-400 bg-stone-50 inline-block px-2 py-1 rounded">
          Ideal: {idealRange}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-24">
      <header>
        <h2 className="text-2xl font-bold text-stone-800">Monitoring Sensor</h2>
        <p className="text-stone-500 text-sm">Data realtime dari unit komposter IoT</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <MetricCard 
          title="Suhu" 
          value={data.temperature} 
          unit="°C" 
          icon={Thermometer} 
          color="bg-red-500"
          idealRange="40-60°C"
        />
        <MetricCard 
          title="Kelembaban" 
          value={data.moisture} 
          unit="%" 
          icon={Droplets} 
          color="bg-blue-500"
          idealRange="40-60%"
        />
        <MetricCard 
          title="pH Tanah" 
          value={data.ph} 
          unit="pH" 
          icon={FlaskConical} 
          color="bg-purple-500"
          idealRange="6.0-7.5"
        />
        <MetricCard 
          title="Gas Metana" 
          value={data.gas} 
          unit="ppm" 
          icon={Wind} 
          color="bg-yellow-500"
          idealRange="< 500"
        />
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
        <h3 className="font-semibold text-stone-800 mb-4">Grafik Suhu (24 Jam)</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" hide />
              <YAxis domain={[20, 70]} hide />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ color: '#ef4444', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#ef4444" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorTemp)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
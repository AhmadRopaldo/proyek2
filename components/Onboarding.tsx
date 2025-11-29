import React, { useState } from 'react';
import { ArrowRight, Leaf, Cpu, Sprout } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Selamat Datang di Waste-to-SoAiI",
      desc: "Ubah sampah organik rumah tangga Anda menjadi pupuk berkualitas tinggi dengan bantuan AI.",
      icon: <Leaf size={64} className="text-emerald-500" />
    },
    {
      title: "Monitoring Cerdas IoT",
      desc: "Pantau suhu, kelembaban, dan pH kompos Anda secara real-time untuk hasil fermentasi optimal.",
      icon: <Cpu size={64} className="text-blue-500" />
    },
    {
      title: "Adaptif Terhadap Iklim",
      desc: "Dapatkan rekomendasi tindakan yang disesuaikan dengan cuaca lokal untuk mencegah kegagalan kompos.",
      icon: <Sprout size={64} className="text-orange-500" />
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-stone-50 p-8">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 max-w-md">
        <div className="w-40 h-40 bg-white rounded-full flex items-center justify-center shadow-xl mb-4 animate-bounce-slow">
          {steps[step].icon}
        </div>
        
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-stone-800 tracking-tight">
            {steps[step].title}
          </h1>
          <p className="text-stone-500 leading-relaxed">
            {steps[step].desc}
          </p>
        </div>

        <div className="flex space-x-2 pt-8">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-emerald-500' : 'w-2 bg-stone-300'}`}
            />
          ))}
        </div>
      </div>

      <button
        onClick={handleNext}
        className="w-full max-w-xs bg-stone-900 text-white py-4 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:bg-black transition-colors"
      >
        <span>{step === steps.length - 1 ? 'Mulai Sekarang' : 'Lanjut'}</span>
        <ArrowRight size={20} />
      </button>
    </div>
  );
};
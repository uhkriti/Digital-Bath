
import React from 'react';

interface BreathVisualizerProps {
  intensity: number;
}

const BreathVisualizer: React.FC<BreathVisualizerProps> = ({ intensity }) => {
  const scale = 1 + intensity * 1.2;
  const opacity = 0.1 + intensity * 0.4;

  return (
    <div className="flex flex-col items-center gap-3 py-6 bg-[#FCF2E6] border-t-minimal">
      <div 
        className="w-8 h-8 rounded-full border-[0.5px] border-[#6C645F] transition-all duration-300 ease-out"
        style={{
          transform: `scale(${scale})`,
          backgroundColor: `rgba(108, 100, 95, ${opacity})`,
        }}
      />
      <span className="text-[8px] tracking-[0.4em] uppercase text-[#6C645F]/40">
        {intensity > 0.5 ? 'Expansive' : intensity > 0.1 ? 'Flowing' : 'Stillness'}
      </span>
    </div>
  );
};

export default BreathVisualizer;

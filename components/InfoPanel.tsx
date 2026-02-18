
import React from 'react';

const InfoPanel: React.FC = () => {
  return (
    <div className="h-full w-64 flex flex-col px-8 py-10 border-l-minimal bg-[#FCF2E6] flex-shrink-0 text-[#6C645F] overflow-y-auto no-scrollbar">
      <h2 className="serif text-xs uppercase tracking-[0.3em] mb-8 opacity-50">Flow Guide</h2>
      
      <div className="flex flex-col gap-6">
        <section>
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-2">Focus</h3>
          <p className="text-[11px] leading-relaxed opacity-70">
            Synchronize your intent with the rhythm of your breath.
          </p>
        </section>

        <section>
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-2">Inhale</h3>
          <p className="text-[11px] leading-relaxed opacity-70">
            The flow expands. Colors deepen. Shapes grow vibrant and full.
          </p>
        </section>

        <section>
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-2">Exhale</h3>
          <p className="text-[11px] leading-relaxed opacity-70">
            The flow softens. Colors fade. Strokes become delicate whispers.
          </p>
        </section>

        <section>
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-semibold mb-2">Method</h3>
          <div className="flex flex-col gap-3">
            <p className="text-[11px] leading-relaxed opacity-70">
              Deep, slow breaths allow for long, fluid paths.
            </p>
            <p className="text-[11px] leading-relaxed opacity-70">
              Quick, shallow breaths create short, subtle marks.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-auto pt-10">
        <div className="w-full h-[0.5px] bg-[#6C645F22] mb-6" />
        <p className="text-[9px] tracking-[0.1em] italic opacity-40">
          Digital Bath — A space for meditative movement.
        </p>
      </div>
    </div>
  );
};

export default InfoPanel;

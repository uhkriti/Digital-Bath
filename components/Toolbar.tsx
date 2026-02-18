import React from 'react';
import { ToolType } from '../types';

interface ToolbarProps {
  currentTool: ToolType;
  setTool: (tool: ToolType) => void;
  primaryColor: string;
  setPrimaryColor: (color: string) => void;
  secondaryColor: string;
  setSecondaryColor: (color: string) => void;
  isRainbow: boolean;
  setIsRainbow: (val: boolean) => void;
  baseSize: number;
  setBaseSize: (size: number) => void;
  onClear: () => void;
  onUndo: () => void;
  onDownload: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  currentTool,
  setTool,
  primaryColor,
  setPrimaryColor,
  secondaryColor,
  setSecondaryColor,
  isRainbow,
  setIsRainbow,
  baseSize,
  setBaseSize,
  onClear,
  onUndo,
  onDownload
}) => {
  const tools = [
    { id: ToolType.BRUSH, icon: 'Ink' },
    { id: ToolType.ERASER, icon: 'Erase' },
    { id: ToolType.BLENDER, icon: 'Blend' },
    { id: ToolType.BUCKET, icon: 'Wash' },
  ];

  const presets = [
    '#99B8F5', '#277D53', '#F297BD', '#FCD681',
    '#AAD59F', '#D2D0F5', '#FFFFFF', '#2F2A20',
    '#FDF3E6'
  ];

  return (
    <div className="h-full w-20 sm:w-28 flex flex-col items-center py-4 sm:py-6 border-r-minimal bg-[#FCF2E6] flex-shrink-0 overflow-y-auto no-scrollbar">
      {/* Tools Section */}
      <div className="flex flex-col gap-2 sm:gap-4 mb-3 sm:mb-6">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={`text-[8px] uppercase tracking-[0.2em] transition-all duration-300 transform -rotate-90 origin-center w-10 h-8 flex items-center justify-center ${
              currentTool === t.id && !isRainbow
                ? 'text-[#6C645F] font-bold underline underline-offset-4' 
                : 'text-[#6C645F]/40 hover:text-[#6C645F]'
            }`}
          >
            {t.icon}
          </button>
        ))}
      </div>

      <div className="w-8 h-[0.5px] bg-[#6C645F22] mb-3 sm:mb-6" />

      {/* Colors Section */}
      <div className="grid grid-cols-2 gap-2 mb-3 sm:mb-6 px-2 sm:px-4">
        {presets.map(color => (
          <button
            key={color}
            onClick={() => {
              setPrimaryColor(color);
              setIsRainbow(false);
            }}
            className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform hover:scale-110 border-minimal ${
              primaryColor === color && !isRainbow ? 'scale-125 border-[#6C645F]' : ''
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
        
        <button
          onClick={() => setIsRainbow(true)}
          className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform hover:scale-110 border-minimal ${
            isRainbow ? 'scale-125 border-[#6C645F]' : ''
          }`}
          style={{ 
            background: 'linear-gradient(45deg, #FFB7B2, #FFDAC1, #E2F0CB, #B5EAD7, #C7CEEA)' 
          }}
          title="Rainbow Mode"
        />
      </div>

      <div className="w-8 h-[0.5px] bg-[#6C645F22] mb-3 sm:mb-6" />

      {/* Size Section */}
      <div className="flex flex-col gap-1 mb-4 sm:mb-8 items-center px-2 sm:px-4 w-full">
        <div className="flex justify-between w-full px-1">
          <span className="text-[7px] uppercase tracking-[0.3em] text-[#6C645F]/60">Size</span>
          <span className="text-[7px] font-medium text-[#6C645F]/80">{baseSize.toFixed(1)}</span>
        </div>
        <input 
          type="range" 
          min="0.5" 
          max="30" 
          step="0.5"
          value={baseSize}
          onChange={(e) => setBaseSize(parseFloat(e.target.value))}
          className="horizontal-slider w-full"
        />
      </div>

      {/* Action Buttons - Moved higher by removing mt-auto and reducing padding */}
      <div className="flex flex-col gap-3 sm:gap-5 pb-4 items-center mt-2">
        <button
          onClick={onDownload}
          className="text-[8px] uppercase tracking-[0.2em] text-[#6C645F]/40 hover:text-[#6C645F] transition-all whitespace-nowrap"
        >
          Save
        </button>
        <button
          onClick={onUndo}
          className="text-[8px] uppercase tracking-[0.2em] text-[#6C645F]/40 hover:text-[#6C645F] transition-all whitespace-nowrap"
        >
          Undo
        </button>
        <button
          onClick={onClear}
          className="text-[8px] uppercase tracking-[0.2em] text-[#6C645F]/40 hover:text-red-800 transition-all whitespace-nowrap"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
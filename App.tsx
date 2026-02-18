
import React, { useState, useEffect, useRef } from 'react';
import { ToolType, AppState } from './types';
import Toolbar from './components/Toolbar';
import { getMeditativePrompt } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    tool: ToolType.BRUSH,
    primaryColor: '#99B8F5',
    secondaryColor: '#F297BD',
    backgroundColor: '#FCF2E6',
    breathIntensity: 0,
    isDrawing: false,
    isAudioActive: false,
    isRainbow: false,
    baseSize: 1.5
  });

  const [prompt, setPrompt] = useState<string>("Silence the mind.");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const intensityRef = useRef(0);
  const rainbowHueRef = useRef(0);
  const historyRef = useRef<ImageData[]>([]);

  const startAudio = async () => {
    if (appState.isAudioActive) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      audioContextRef.current = audioContext;
      setAppState(prev => ({ ...prev, isAudioActive: true }));

      const updateIntensity = () => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / bufferLength;
        const normalized = Math.min(average / 100, 1);
        intensityRef.current = intensityRef.current * 0.9 + normalized * 0.1;
        setAppState(prev => ({ ...prev, breathIntensity: intensityRef.current }));
        requestAnimationFrame(updateIntensity);
      };

      updateIntensity();
    } catch (err) {
      console.error("Microphone access denied", err);
    }
  };

  useEffect(() => {
    const fetchPrompt = async () => {
      const p = await getMeditativePrompt();
      setPrompt(p);
    };
    fetchPrompt();
  }, []);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        if (historyRef.current.length > 30) {
          historyRef.current.shift();
        }
      }
    }
  };

  const undo = () => {
    if (historyRef.current.length > 1) {
      historyRef.current.pop();
      const lastState = historyRef.current[historyRef.current.length - 1];
      const canvas = canvasRef.current;
      if (canvas && lastState) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.putImageData(lastState, 0, 0);
        }
      }
    } else if (historyRef.current.length === 1) {
      historyRef.current = [];
      clearCanvas(false);
    }
  };

  const clearCanvas = (resetHistory = true) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = appState.backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (resetHistory) {
          saveToHistory();
        }
      }
    }
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = `digital-bath.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!appState.isAudioActive) {
      startAudio();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;

    if (appState.tool === ToolType.BUCKET) {
      saveToHistory();
      const colorToUse = appState.isRainbow ? `hsl(${rainbowHueRef.current}, 70%, 80%)` : appState.primaryColor;
      setAppState(prev => ({ ...prev, backgroundColor: colorToUse }));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = colorToUse;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    setAppState(prev => ({ ...prev, isDrawing: true }));
    lastPoint.current = { x, y };
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!appState.isDrawing || !canvasRef.current || !lastPoint.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;

    const baseSize = appState.tool === ToolType.ERASER ? 30 : appState.baseSize;
    const breathFactor = appState.tool === ToolType.ERASER ? 140 : 80;
    const size = baseSize + (intensityRef.current * breathFactor);

    if (appState.isRainbow) {
      rainbowHueRef.current = (rainbowHueRef.current + 0.5) % 360;
    }

    const currentStrokeColor = appState.isRainbow 
      ? `hsl(${rainbowHueRef.current}, 70%, 80%)` 
      : appState.primaryColor;

    if (appState.tool === ToolType.BLENDER) {
      const smudgeArea = Math.max(10, size * 2);
      const halfSmudge = smudgeArea / 2;
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.1 + (intensityRef.current * 0.15);
      ctx.drawImage(
        canvas,
        lastPoint.current.x - halfSmudge,
        lastPoint.current.y - halfSmudge,
        smudgeArea,
        smudgeArea,
        x - halfSmudge,
        y - halfSmudge,
        smudgeArea,
        smudgeArea
      );
      ctx.globalAlpha = 1.0;
    } else if (appState.tool === ToolType.ERASER) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(x, y);
      ctx.lineCap = 'round';
      ctx.lineWidth = size;
      ctx.stroke();
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = currentStrokeColor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = size;
      ctx.shadowBlur = size / 4;
      ctx.shadowColor = currentStrokeColor;
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    lastPoint.current = { x, y };
  };

  const handleMouseUp = () => {
    if (appState.isDrawing) {
      saveToHistory();
    }
    setAppState(prev => ({ ...prev, isDrawing: false }));
    lastPoint.current = null;
  };

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const temp = ctx.getImageData(0, 0, canvas.width, canvas.height);
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        ctx.fillStyle = appState.backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.putImageData(temp, 0, 0);
        if (historyRef.current.length === 0) saveToHistory();
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [appState.backgroundColor]);

  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden bg-[#FCF2E6]">
      <header className="py-4 sm:py-6 px-4 sm:px-8 flex flex-col sm:flex-row justify-between items-center border-b-minimal gap-2 sm:gap-0">
        <div className="sm:w-48 text-center sm:text-left">
          <h1 className="serif text-base sm:text-lg tracking-widest text-[#6C645F] font-light">Digital Bath</h1>
        </div>
        <div className="flex flex-col items-center text-center">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#6C645F] opacity-80">Select a color. Draw freely.</p>
          <p className="text-[8px] sm:text-[9px] uppercase tracking-[0.15em] text-[#6C645F] opacity-40 mt-0.5 sm:mt-1">Turn on the mic to let your breath shape the strokes.</p>
        </div>
        <div className="hidden sm:block sm:w-48"></div> {/* Spacer to balance the layout */}
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <Toolbar 
          currentTool={appState.tool}
          setTool={(tool) => setAppState(prev => ({ ...prev, tool }))}
          primaryColor={appState.primaryColor}
          setPrimaryColor={(color) => setAppState(prev => ({ ...prev, primaryColor: color }))}
          secondaryColor={appState.secondaryColor}
          setSecondaryColor={(color) => setAppState(prev => ({ ...prev, secondaryColor: color }))}
          isRainbow={appState.isRainbow}
          setIsRainbow={(val) => setAppState(prev => ({ ...prev, isRainbow: val }))}
          baseSize={appState.baseSize}
          setBaseSize={(size) => setAppState(prev => ({ ...prev, baseSize: size }))}
          onClear={() => clearCanvas(true)}
          onUndo={undo}
          onDownload={downloadCanvas}
        />

        <div ref={containerRef} className="flex-grow relative overflow-hidden bg-[#FCF2E6]">
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
            className="cursor-crosshair w-full h-full"
          />
        </div>
      </div>

      <div className="w-full h-[0.5px] bg-[#6C645F11] relative overflow-hidden">
        <div 
          className="h-full bg-[#6C645F] transition-all duration-300 ease-out"
          style={{ width: `${appState.breathIntensity * 100}%`, opacity: 0.2 }}
        />
      </div>
    </div>
  );
};

export default App;

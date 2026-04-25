/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import type { MouseEvent, TouchEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wind, Trash2, Flower2, Droplets, Pen, MousePointer2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Point {
  x: number;
  y: number;
  type: 'sand' | 'water';
}

interface Flower {
  id: string;
  x: number;
  y: number;
  scale: number;
  color: string;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState<'sand' | 'water'>('sand');
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [brushSize, setBrushSize] = useState(20);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);

  // Initialize canvas size
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        canvasRef.current.width = width;
        canvasRef.current.height = height;
        
        // Redraw initial texture
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          drawBackground(ctx, width, height);
        }
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [mode]); // Re-initialize if mode changes (for texture)

  const drawBackground = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = mode === 'sand' ? '#FFF9F2' : '#74B9FF';
    ctx.fillRect(0, 0, w, h);

    // Add noise texture for sand
    if (mode === 'sand') {
      const imageData = ctx.createImageData(w, h);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 12;
        data[i] = 255 - noise;
        data[i + 1] = 249 - noise;
        data[i + 2] = 242 - noise;
        data[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
    }
  };

  const draw = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = (e as MouseEvent).clientX - rect.left;
      y = (e as MouseEvent).clientY - rect.top;
    }

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    if (mode === 'sand') {
      ctx.strokeStyle = 'rgba(255, 118, 117, 0.3)';
      ctx.shadowBlur = 6;
      ctx.shadowColor = 'rgba(214, 48, 49, 0.1)';
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.shadowBlur = 12;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
    }

    ctx.beginPath();
    if (lastPoint) {
      ctx.moveTo(lastPoint.x, lastPoint.y);
    } else {
      ctx.moveTo(x, y);
    }
    ctx.lineTo(x, y);
    ctx.stroke();

    setLastPoint({ x, y });
  }, [isDrawing, mode, lastPoint, brushSize]);

  const handleStart = (e: MouseEvent | TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY) - rect.top;
    setLastPoint({ x, y });
  };

  const handleEnd = () => {
    setIsDrawing(false);
    setLastPoint(null);
  };

  const clearGarden = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    drawBackground(ctx, canvasRef.current.width, canvasRef.current.height);
    setFlowers([]);
    
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#FF7675', '#55E6C1', '#FDCB6E', '#74B9FF']
    });
  };

  const plantFlower = () => {
    const margin = 50;
    const width = canvasRef.current?.width || 800;
    const height = canvasRef.current?.height || 600;
    
    const newFlower: Flower = {
      id: Math.random().toString(36).substr(2, 9),
      x: margin + Math.random() * (width - margin * 2),
      y: margin + Math.random() * (height - margin * 2),
      scale: 0.7 + Math.random() * 1.8,
      color: ['#FF7675', '#55E6C1', '#FDCB6E', '#74B9FF', '#a29bfe'][Math.floor(Math.random() * 5)]
    };
    
    setFlowers(prev => [...prev, newFlower]);
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-dark font-sans selection:bg-brand-coral selection:text-white overflow-hidden flex flex-col p-6 md:p-10">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 z-10">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl md:text-6xl font-black text-brand-coral tracking-tighter uppercase"
          >
            ZenBox
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-brand-grey font-medium mt-1"
          >
            Small strokes to a big smile.
          </motion.p>
        </div>

        <div className="flex items-center gap-4 bg-white p-3 px-6 rounded-full shadow-sm border-4 border-brand-mint">
           <div className="flex flex-col items-end">
            <span className="block text-[10px] font-bold text-brand-grey uppercase tracking-widest">Atmosphere</span>
            <span className="text-xl font-black text-brand-dark">{mode === 'sand' ? 'EARTHY' : 'FLUID'}</span>
          </div>
          <div className="w-12 h-12 bg-brand-yellow border-2 border-brand-dark rounded-full flex items-center justify-center text-2xl">
            {mode === 'sand' ? '🏜️' : '🌊'}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 grid grid-cols-12 gap-8 min-h-0">
        {/* Left Sidebar: Controls & Stats */}
        <aside className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-brand-mint p-8 rounded-[40px] neo-shadow-mint border-4 border-brand-dark"
          >
            <h2 className="text-2xl font-black mb-4 text-[#006266]">Creative Energy</h2>
            <div className="w-full h-10 bg-white/40 rounded-full overflow-hidden border-2 border-[#006266] mb-4">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (flowers.length * 10) + 20)}%` }}
                className="h-full bg-white flex items-center px-4"
              >
                <span className="text-[10px] font-bold text-[#006266] whitespace-nowrap">
                  {Math.min(100, (flowers.length * 10) + 20)}% CHARGED
                </span>
              </motion.div>
            </div>
            <p className="text-xs font-bold text-[#006266]/80 leading-relaxed uppercase">
              Plant flowers to increase your creative resonance.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-brand-blue p-8 rounded-[40px] neo-shadow-blue border-4 border-brand-dark flex-1 flex flex-col"
          >
            <h2 className="text-2xl font-black mb-4 text-[#0652DD]">Inventory</h2>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i} 
                  className={`aspect-square bg-white border-2 border-brand-dark rounded-2xl flex items-center justify-center text-2xl ${i >= flowers.length ? 'grayscale opacity-30 shadow-none' : 'shadow-sm'}`}
                >
                  {['🌸', '🍀', '✨', '💎', '🎨', '🌈'][i]}
                </div>
              ))}
            </div>
            <div className="mt-auto flex flex-col gap-3">
              <button 
                onClick={plantFlower}
                className="w-full py-4 bg-brand-yellow text-brand-dark border-4 border-brand-dark font-black rounded-2xl shadow-[4px_4px_0px_0px_#2D3436] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all uppercase text-sm tracking-widest"
              >
                Plant Flower
              </button>
              <button 
                onClick={clearGarden}
                className="w-full py-4 bg-white text-brand-dark border-4 border-brand-dark font-black rounded-2xl shadow-[4px_4px_0px_0px_#2D3436] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all uppercase text-sm tracking-widest"
              >
                Rake Garden
              </button>
            </div>
          </motion.div>
        </aside>

        {/* Right Content: The Garden */}
        <section className="col-span-12 lg:col-span-9 flex flex-col gap-6 relative">
          <div 
            ref={containerRef}
            className="flex-1 bg-white border-4 border-brand-coral rounded-[40px] neo-shadow-coral overflow-hidden relative cursor-crosshair touch-none group"
          >
            <canvas
              ref={canvasRef}
              onMouseDown={handleStart}
              onMouseMove={draw}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={handleStart}
              onTouchMove={draw}
              onTouchEnd={handleEnd}
              className="w-full h-full block"
            />

            {/* Floating Flowers */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <AnimatePresence>
                {flowers.map((flower) => (
                  <motion.div
                    key={flower.id}
                    initial={{ scale: 0, opacity: 0, rotate: -45 }}
                    animate={{ scale: flower.scale, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0, opacity: 0 }}
                    style={{ 
                      left: flower.x, 
                      top: flower.y,
                      color: flower.color
                    }}
                    className="absolute origin-center drop-shadow-[2px_2px_0px_rgba(0,0,0,0.2)]"
                  >
                    <Flower2 size={24} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Interaction hint */}
            {flowers.length === 0 && !isDrawing && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none"
              >
                <div className="w-24 h-24 bg-brand-coral/10 rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse">
                  <Pen size={40} className="text-brand-coral" />
                </div>
                <p className="font-black text-2xl uppercase tracking-widest text-brand-dark">Pick Your Path!</p>
                <p className="text-brand-grey font-bold">Draw patterns to cultivate peace.</p>
              </motion.div>
            )}

            {/* Mode Switcher Overlay */}
            <button 
              onClick={() => setMode(mode === 'sand' ? 'water' : 'sand')}
              className="absolute top-6 right-6 p-4 bg-white border-4 border-brand-dark rounded-full shadow-[4px_4px_0px_0px_#2D3436] hover:scale-110 active:scale-95 transition-all text-xl"
            >
              {mode === 'sand' ? '🌊' : '🏜️'}
            </button>
          </div>

          {/* Simple Stat Bar */}
          <div className="bg-brand-yellow h-28 rounded-[40px] border-4 border-brand-dark neo-shadow-yellow flex items-center px-10 gap-10">
            <div className="flex items-center gap-4">
              <span className="text-5xl">💎</span>
              <div>
                <span className="block text-xs font-black uppercase text-[#B7791F]">Tokens Earned</span>
                <span className="text-3xl font-black text-brand-dark">{flowers.length * 50}</span>
              </div>
            </div>
            <div className="h-12 w-1 bg-brand-dark/10 rounded-full"></div>
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex justify-between items-end">
                <span className="text-xs font-black uppercase text-[#B7791F]">Brush Diameter</span>
                <span className="text-sm font-black text-brand-dark">{brushSize}PX</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="80" 
                value={brushSize} 
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="w-full h-4 bg-white rounded-full appearance-none cursor-pointer border-2 border-brand-dark accent-brand-coral"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Navigation Simulation Bar */}
      <nav className="mt-8 flex justify-center z-10">
        <div className="bg-white rounded-full shadow-lg border-2 border-[#DFE6E9] p-2 flex gap-2 overflow-hidden">
          <button className="px-10 py-3 bg-brand-coral text-white rounded-full font-black text-sm uppercase tracking-widest transition-all hover:opacity-90">Garden</button>
          <button className="px-10 py-3 text-brand-grey font-black text-sm uppercase tracking-widest transition-all hover:bg-brand-bg rounded-full">Patterns</button>
          <button className="px-10 py-3 text-brand-grey font-black text-sm uppercase tracking-widest transition-all hover:bg-brand-bg rounded-full">Spirit</button>
        </div>
      </nav>
    </div>
  );
}

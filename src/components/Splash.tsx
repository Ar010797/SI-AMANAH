/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { School, Sparkles } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [progress, setProgress] = useState(0);
  const [schoolProfile, setSchoolProfile] = useState({
    name: 'Miftahussalam',
    watermarkText: 'MIFTAHUSSALAM',
    logo: '',
    watermarkImage: ''
  });

  useEffect(() => {
    const cached = localStorage.getItem('MI_SCHOOL_PROFILE');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.name) {
          setSchoolProfile(parsed);
        }
      } catch (err) {
        // ignore
      }
    }

    // Elegant incremental progress simulation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 4;
      });
    }, 100);

    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <div 
      id="splash_screen" 
      className="fixed inset-0 bg-[#064e3b] flex flex-col items-center justify-center text-white z-50 select-none overflow-hidden"
    >
      {/* Absolute Centered Background Watermark - Non-Rotated, 10% Opacity */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        {schoolProfile.watermarkImage ? (
          <img
            src={schoolProfile.watermarkImage}
            alt="Watermark"
            className="h-2/3 object-contain opacity-5 select-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-emerald-950 font-black text-7xl md:text-9xl tracking-[0.25em] opacity-20 uppercase">
            {schoolProfile.watermarkText || schoolProfile.name}
          </span>
        )}
      </div>

      <div className="text-center z-10 flex flex-col items-center space-y-5 px-6 max-w-lg">
        {/* Animated Dome Icon Circle */}
        <div className="relative p-6 bg-gradient-to-br from-amber-400 to-amber-500 rounded-full shadow-2xl mb-2 border-2 border-amber-300 animate-[bounce_2s_infinite] h-24 w-24 flex items-center justify-center overflow-hidden">
          {schoolProfile.logo ? (
            <img 
              src={schoolProfile.logo} 
              alt="Logo" 
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          ) : (
            <School className="w-12 h-12 text-[#064e40]" id="splash_school_icon" />
          )}
          <div className="absolute -top-1 -right-1 flex h-4.5 w-4.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4.5 w-4.5 bg-yellow-500"></span>
          </div>
        </div>

        {/* Headings */}
        <div className="space-y-1">
          <h1 className="text-4xl md:text-5xl font-black tracking-widest text-[#fbbf24] drop-shadow-md">
            SI-AMANAH
          </h1>
          <p className="text-xl md:text-2xl font-semibold text-emerald-100 tracking-widest uppercase truncate max-w-sm">
            {schoolProfile.name}
          </p>
        </div>

        <div className="h-[2px] w-64 bg-emerald-950 rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-100"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex items-center space-x-1.5 text-xs text-emerald-300 tracking-wider font-semibold uppercase animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Sistem Akademik & Keuangan Real-Time</span>
        </div>
      </div>

      {/* Decorative Bottom Details */}
      <div className="absolute bottom-6 text-center text-xs text-emerald-400 font-mono tracking-widest opacity-80 uppercase">
        {schoolProfile.name} • DIGITAL PORTAL • v2026.05
      </div>
    </div>
  );
}

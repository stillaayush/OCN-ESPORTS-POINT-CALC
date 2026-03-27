'use client';

import { useState, useEffect } from 'react';
import { Award, Sparkles } from 'lucide-react';

interface SponsorCardProps {
  name: string;
  logo?: string;
  description?: string;
  website?: string;
}

export default function SponsorSection() {
  const [isHovering, setIsHovering] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sponsors: SponsorCardProps[] = [
    {
      name: 'ODDSOCEAN',
      description: 'Esports Organization & Talent Management | Proud Owner of Redants',
      website: 'https://oddsocean.com',
    },
  ];

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-slate-900/20 to-slate-950/50 border-t border-cyan-500/20">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Award className="w-6 h-6 text-cyan-400" />
            <h2 className="text-3xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-cyan-300 to-cyan-400">
              Powered By
            </h2>
            <Sparkles className="w-6 h-6 text-cyan-400" />
          </div>
          <p className="text-sm text-cyan-300/70 font-semibold uppercase tracking-wider">
            Official Esports Partner & Talent Management
          </p>
        </div>

        {/* Sponsors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-8 justify-items-center">
          {sponsors.map((sponsor, index) => (
            <div key={index} className="w-full max-w-md">
              {/* 3D Perspective Container */}
              <div
                className="relative group"
                style={{
                  perspective: '1200px',
                }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                {/* 3D Card with Rotation Effect */}
                <div
                  className="relative h-64 rounded-xl overflow-hidden transition-transform duration-500 ease-out"
                  style={{
                    transform: isHovering
                      ? 'rotateX(5deg) rotateY(-5deg) scale(1.05)'
                      : 'rotateX(0deg) rotateY(0deg) scale(1)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Background Gradient Card */}
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-cyan-500/40 rounded-xl" />

                  {/* Animated Glow Effect */}
                  <div
                    className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background:
                        'radial-gradient(circle at top right, rgba(34, 211, 238, 0.3), transparent)',
                      filter: 'blur(20px)',
                    }}
                  />

                  {/* Content Container */}
                  <div className="relative h-full flex flex-col items-center justify-center gap-4 p-8">
                    {/* Top Accent Line */}
                    <div
                      className="h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full transition-all duration-500"
                      style={{
                        width: isHovering ? '80%' : '40%',
                      }}
                    />

                    {/* Sponsor Logo/Name */}
                    <div className="relative">
                      <h3 className="text-4xl font-black uppercase tracking-widest text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400 transition-all duration-500 group-hover:from-yellow-400 group-hover:via-cyan-400 group-hover:to-purple-400">
                        {sponsor.name}
                      </h3>

                      {/* Animated Badge */}
                      <div
                        className="absolute -top-6 right-0 px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full text-xs font-black text-white opacity-0 group-hover:opacity-100 transition-all duration-500"
                        style={{
                          transform: isHovering
                            ? 'translateY(0px) scale(1)'
                            : 'translateY(10px) scale(0.8)',
                        }}
                      >
                        OFFICIAL
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-cyan-200/80 text-center font-semibold uppercase tracking-wider transition-all duration-500 group-hover:text-cyan-100">
                      {sponsor.description}
                    </p>

                    {/* Bottom Accent Line */}
                    <div
                      className="h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full transition-all duration-500"
                      style={{
                        width: isHovering ? '80%' : '40%',
                      }}
                    />

                    {/* Interactive Dots */}
                    <div className="flex gap-2 mt-2">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="w-2 h-2 bg-cyan-400 rounded-full opacity-50 group-hover:opacity-100 transition-all duration-500"
                          style={{
                            animation: isHovering
                              ? `pulse 1.5s ease-in-out ${i * 0.2}s infinite`
                              : 'none',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Border Glow on Hover */}
                  <div
                    className="absolute inset-0 rounded-xl pointer-events-none border border-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      boxShadow: isHovering
                        ? '0 0 30px rgba(34, 211, 238, 0.5), inset 0 0 30px rgba(34, 211, 238, 0.1)'
                        : 'none',
                    }}
                  />
                </div>

                {/* Floating Particles Effect */}
                <div className="absolute inset-0 -z-10">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-0 group-hover:opacity-40"
                      style={{
                        left: `${20 + i * 15}%`,
                        top: `${30 + Math.random() * 40}%`,
                        animation: isHovering
                          ? `float 3s ease-in-out ${i * 0.3}s infinite`
                          : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Badge */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-full">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <p className="text-xs text-cyan-300 font-bold uppercase tracking-wider">
              Esports Management & Talent Partner
            </p>
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Keyframe Animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
            opacity: 0;
          }
          50% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.4;
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 0.4;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
      `}</style>
    </section>
  );
}

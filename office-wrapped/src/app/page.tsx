/**
 * Office Wrapped 2025 - Main Page
 * A fun app to generate and share your office stats for the year
 */

'use client';

import React, { useState } from 'react';
import StatsForm from '@/components/StatsForm';
import StatsDisplay from '@/components/StatsDisplay';
import ShareableCard from '@/components/ShareableCard';
import { OfficeStats, GeneratedStats } from '@/types/stats';
import { generateWrappedStats, generateRandomStats } from '@/lib/statsGenerator';

type AppState = 'landing' | 'form' | 'display';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [generatedStats, setGeneratedStats] = useState<GeneratedStats | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  const handleStart = () => {
    setAppState('form');
  };

  const handleFormSubmit = (stats: OfficeStats) => {
    const generated = generateWrappedStats(stats);
    setGeneratedStats(generated);
    setAppState('display');
  };

  const handleGenerateRandom = () => {
    const randomStats = generateRandomStats('Mystery Worker');
    const generated = generateWrappedStats(randomStats);
    setGeneratedStats(generated);
    setAppState('display');
  };

  const handleRestart = () => {
    setGeneratedStats(null);
    setAppState('landing');
  };

  const handleDownload = () => {
    setShowShareModal(true);
  };

  return (
    <main className="min-h-screen flex flex-col">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-600/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 p-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full">
          <span className="text-xl">🏢</span>
          <span className="font-bold text-white">Office Wrapped</span>
          <span className="text-purple-400 font-mono text-sm">2025</span>
        </div>
      </header>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-6">
        {appState === 'landing' && (
          <div className="text-center max-w-2xl animate-slide-up">
            <div className="text-6xl mb-6 animate-float">📊</div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-500 to-blue-400 bg-clip-text text-transparent animate-gradient">
              Office Wrapped 2025
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-lg mx-auto">
              Discover your office personality, unlock achievements, and share your 
              year in work with the world. 🎉
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button
                onClick={handleStart}
                className="px-8 py-4 gradient-primary rounded-xl font-bold text-white text-lg
                         hover:opacity-90 transition-all animate-pulse-glow"
              >
                🚀 Get Started
              </button>
              <button
                onClick={handleGenerateRandom}
                className="px-8 py-4 glass rounded-xl font-medium text-white text-lg
                         hover:bg-white/10 transition-all"
              >
                🎲 Try with Random Stats
              </button>
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                { emoji: '🎭', title: 'Office Personality', desc: 'Find out your work style' },
                { emoji: '🏆', title: 'Achievements', desc: 'Unlock your top moments' },
                { emoji: '📱', title: 'Share Cards', desc: 'Download for social media' },
              ].map((feature, index) => (
                <div
                  key={feature.title}
                  className={`glass rounded-xl p-4 animate-slide-up stagger-${index + 1}`}
                  style={{ opacity: 0 }}
                >
                  <span className="text-3xl mb-2 block">{feature.emoji}</span>
                  <h3 className="font-bold text-white mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {appState === 'form' && (
          <div className="w-full animate-slide-up">
            <StatsForm onSubmit={handleFormSubmit} onGenerateRandom={handleGenerateRandom} />
          </div>
        )}

        {appState === 'display' && generatedStats && (
          <div className="w-full animate-slide-up">
            <StatsDisplay
              data={generatedStats}
              onDownload={handleDownload}
              onRestart={handleRestart}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="relative z-10 p-6 text-center">
        <p className="text-gray-500 text-sm">
          Made for fun • Not affiliated with any company •{' '}
          <span className="text-purple-400">Share your wrapped!</span>
        </p>
      </footer>

      {/* Share modal */}
      {showShareModal && generatedStats && (
        <ShareableCard data={generatedStats} onClose={() => setShowShareModal(false)} />
      )}
    </main>
  );
}

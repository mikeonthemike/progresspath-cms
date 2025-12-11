/**
 * Stats Display Component
 * Shows the generated Wrapped stats with animations
 */

'use client';

import React, { useState, useRef, useCallback } from 'react';
import { GeneratedStats, PERSONALITY_DETAILS } from '@/types/stats';

interface StatsDisplayProps {
  data: GeneratedStats;
  onDownload: () => void;
  onRestart: () => void;
}

type Screen = 'personality' | 'achievement' | 'stats' | 'facts' | 'final';

export default function StatsDisplay({ data, onDownload, onRestart }: StatsDisplayProps) {
  const [currentScreen, setCurrentScreen] = useState<Screen>('personality');
  const [isAnimating, setIsAnimating] = useState(true);
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const screens: Screen[] = ['personality', 'achievement', 'stats', 'facts', 'final'];
  const currentIndex = screens.indexOf(currentScreen);

  // Trigger animation when navigating screens
  const navigateToScreen = useCallback((screen: Screen) => {
    setIsAnimating(true);
    setCurrentScreen(screen);
    
    // Clear any existing timer
    if (animationTimerRef.current) {
      clearTimeout(animationTimerRef.current);
    }
    
    // Reset animation state after animation completes
    animationTimerRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, 600);
  }, []);

  const nextScreen = () => {
    if (currentIndex < screens.length - 1) {
      navigateToScreen(screens[currentIndex + 1]);
    }
  };

  const prevScreen = () => {
    if (currentIndex > 0) {
      navigateToScreen(screens[currentIndex - 1]);
    }
  };

  const personalityDetails = PERSONALITY_DETAILS[data.personality];

  const renderScreen = () => {
    switch (currentScreen) {
      case 'personality':
        return (
          <div className="text-center">
            <p className="text-purple-400 text-sm uppercase tracking-widest mb-4">
              Your 2025 Office Personality
            </p>
            <div className={`text-8xl mb-6 ${isAnimating ? 'animate-count-up' : ''}`}>
              {personalityDetails.emoji}
            </div>
            <h2 className={`text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r ${personalityDetails.color} bg-clip-text text-transparent ${isAnimating ? 'animate-slide-up' : ''}`}>
              {personalityDetails.title}
            </h2>
            <p className="text-xl text-gray-300 max-w-md mx-auto">
              {personalityDetails.description}
            </p>
          </div>
        );

      case 'achievement':
        return (
          <div className="text-center">
            <p className="text-yellow-400 text-sm uppercase tracking-widest mb-4">
              Top Achievement of 2025
            </p>
            <div className={`text-8xl mb-6 ${isAnimating ? 'animate-float' : ''}`}>
              {data.topAchievement.emoji}
            </div>
            <h2 className={`text-3xl md:text-4xl font-bold mb-4 text-white ${isAnimating ? 'animate-slide-up' : ''}`}>
              {data.topAchievement.title}
            </h2>
            <p className="text-lg text-gray-300 max-w-md mx-auto">
              {data.topAchievement.description}
            </p>
          </div>
        );

      case 'stats':
        return (
          <div className="text-center">
            <p className="text-cyan-400 text-sm uppercase tracking-widest mb-6">
              Your Numbers This Year
            </p>
            <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
              {[
                { label: 'Meetings', value: data.stats.meetingsAttended, emoji: '📅' },
                { label: 'Emails Sent', value: data.stats.emailsSent, emoji: '📧' },
                { label: 'Coffees', value: data.stats.coffeesCups, emoji: '☕' },
                { label: 'Slack Messages', value: data.stats.slackMessages, emoji: '💬' },
                { label: 'WFH Days', value: data.stats.wfhDays, emoji: '🏠' },
                { label: 'Spreadsheets', value: data.stats.spreadsheetsMade, emoji: '📊' },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={`glass rounded-2xl p-4 ${isAnimating ? `animate-slide-up stagger-${index + 1}` : ''}`}
                  style={{ opacity: isAnimating ? 0 : 1 }}
                >
                  <span className="text-2xl">{stat.emoji}</span>
                  <p className="text-2xl font-bold text-white mt-2">
                    {stat.value.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'facts':
        return (
          <div className="text-center">
            <p className="text-pink-400 text-sm uppercase tracking-widest mb-6">
              Fun Facts About Your Year
            </p>
            <div className="space-y-4 max-w-lg mx-auto">
              {data.funFacts.map((fact, index) => (
                <div
                  key={index}
                  className={`glass rounded-2xl p-4 text-left ${isAnimating ? `animate-slide-in-right stagger-${index + 1}` : ''}`}
                  style={{ opacity: isAnimating ? 0 : 1 }}
                >
                  <p className="text-gray-200">{fact}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'final':
        return (
          <div className="text-center">
            <p className="text-green-400 text-sm uppercase tracking-widest mb-4">
              That&apos;s a Wrap!
            </p>
            <div className={`text-6xl mb-4 ${isAnimating ? 'animate-float' : ''}`}>
              🎉
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2 text-white">
              {data.stats.name}&apos;s 2025
            </h2>
            <p className="text-lg text-gray-400 mb-8">
              {data.stats.jobTitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={onDownload}
                className="px-8 py-4 gradient-primary rounded-xl font-bold text-white 
                         hover:opacity-90 transition-all animate-pulse-glow"
              >
                📥 Download & Share
              </button>
              <button
                onClick={onRestart}
                className="px-8 py-4 glass rounded-xl font-medium text-white 
                         hover:bg-white/10 transition-all"
              >
                🔄 Start Over
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-8">
        {screens.map((screen, index) => (
          <button
            key={screen}
            onClick={() => navigateToScreen(screen)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentIndex
                ? 'w-8 bg-purple-500'
                : index < currentIndex
                ? 'bg-purple-500/50'
                : 'bg-gray-600'
            }`}
          />
        ))}
      </div>

      {/* Screen content */}
      <div className="min-h-[400px] flex items-center justify-center px-4">
        {renderScreen()}
      </div>

      {/* Navigation */}
      {currentScreen !== 'final' && (
        <div className="flex justify-between mt-8">
          <button
            onClick={prevScreen}
            disabled={currentIndex === 0}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              currentIndex === 0
                ? 'opacity-0 cursor-default'
                : 'glass text-white hover:bg-white/10'
            }`}
          >
            ← Back
          </button>
          <button
            onClick={nextScreen}
            className="px-6 py-3 gradient-primary rounded-xl font-medium text-white 
                     hover:opacity-90 transition-all"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Shareable Card Component
 * Generates downloadable images for social media sharing
 */

'use client';

import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { GeneratedStats, PERSONALITY_DETAILS } from '@/types/stats';

interface ShareableCardProps {
  data: GeneratedStats;
  onClose: () => void;
}

type CardStyle = 'personality' | 'stats' | 'achievement';

export default function ShareableCard({ data, onClose }: ShareableCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [selectedStyle, setSelectedStyle] = useState<CardStyle>('personality');
  const [isDownloading, setIsDownloading] = useState(false);

  const personalityDetails = PERSONALITY_DETAILS[data.personality];

  const handleDownload = async () => {
    if (!cardRef.current) return;

    setIsDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: '#0a0a0a',
      });

      const link = document.createElement('a');
      link.download = `office-wrapped-2025-${selectedStyle}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert('Failed to generate image. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const renderCardContent = () => {
    switch (selectedStyle) {
      case 'personality':
        return (
          <div
            ref={cardRef}
            className="w-[400px] h-[500px] rounded-3xl p-8 flex flex-col items-center justify-center text-center"
            style={{
              background: `linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)`,
            }}
          >
            <p className="text-purple-400 text-xs uppercase tracking-widest mb-2">
              Office Wrapped 2025
            </p>
            <div className="text-7xl mb-4">{personalityDetails.emoji}</div>
            <h2
              className={`text-3xl font-bold mb-3 bg-gradient-to-r ${personalityDetails.color} bg-clip-text text-transparent`}
            >
              {personalityDetails.title}
            </h2>
            <p className="text-gray-300 text-sm mb-6 max-w-[280px]">
              {personalityDetails.description}
            </p>
            <div className="border-t border-gray-700 pt-4 w-full">
              <p className="text-white font-medium">{data.stats.name}</p>
              <p className="text-gray-500 text-sm">{data.stats.jobTitle}</p>
            </div>
            <p className="text-gray-600 text-xs mt-6">office-wrapped.vercel.app</p>
          </div>
        );

      case 'stats':
        return (
          <div
            ref={cardRef}
            className="w-[400px] h-[500px] rounded-3xl p-6 flex flex-col"
            style={{
              background: `linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)`,
            }}
          >
            <div className="text-center mb-4">
              <p className="text-cyan-400 text-xs uppercase tracking-widest">
                Office Wrapped 2025
              </p>
              <p className="text-white font-medium mt-1">{data.stats.name}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 flex-1">
              {[
                { label: 'Meetings', value: data.stats.meetingsAttended, emoji: '📅' },
                { label: 'Emails', value: data.stats.emailsSent, emoji: '📧' },
                { label: 'Coffees', value: data.stats.coffeesCups, emoji: '☕' },
                { label: 'Slack', value: data.stats.slackMessages, emoji: '💬' },
                { label: 'WFH Days', value: data.stats.wfhDays, emoji: '🏠' },
                { label: 'Spreadsheets', value: data.stats.spreadsheetsMade, emoji: '📊' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/5 rounded-xl p-3 flex flex-col items-center justify-center"
                >
                  <span className="text-xl">{stat.emoji}</span>
                  <p className="text-xl font-bold text-white mt-1">
                    {stat.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="text-gray-600 text-xs text-center mt-4">
              office-wrapped.vercel.app
            </p>
          </div>
        );

      case 'achievement':
        return (
          <div
            ref={cardRef}
            className="w-[400px] h-[500px] rounded-3xl p-8 flex flex-col items-center justify-center text-center"
            style={{
              background: `linear-gradient(135deg, #1a1a2e 0%, #2d1b4e 50%, #1a0a2e 100%)`,
            }}
          >
            <p className="text-yellow-400 text-xs uppercase tracking-widest mb-2">
              2025 Achievement Unlocked
            </p>
            <div className="text-7xl mb-4">{data.topAchievement.emoji}</div>
            <h2 className="text-2xl font-bold mb-3 text-white">
              {data.topAchievement.title}
            </h2>
            <p className="text-gray-300 text-sm mb-6 max-w-[280px]">
              {data.topAchievement.description}
            </p>
            <div className="border-t border-gray-700 pt-4 w-full">
              <p className="text-white font-medium">{data.stats.name}</p>
              <p className="text-gray-500 text-sm">{data.stats.jobTitle}</p>
            </div>
            <p className="text-gray-600 text-xs mt-6">office-wrapped.vercel.app</p>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Download Your Card</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Style selector */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'personality', label: '🎭 Personality' },
            { id: 'stats', label: '📊 Stats' },
            { id: 'achievement', label: '🏆 Achievement' },
          ].map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id as CardStyle)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                selectedStyle === style.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>

        {/* Card preview */}
        <div className="flex justify-center mb-6 overflow-hidden rounded-2xl">
          <div className="transform scale-[0.85] origin-top">
            {renderCardContent()}
          </div>
        </div>

        {/* Download button */}
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full py-4 gradient-primary rounded-xl font-bold text-white 
                   hover:opacity-90 transition-all disabled:opacity-50"
        >
          {isDownloading ? '⏳ Generating...' : '📥 Download Image'}
        </button>

        <p className="text-gray-500 text-xs text-center mt-4">
          Perfect for sharing on LinkedIn, Twitter, or Instagram Stories!
        </p>
      </div>
    </div>
  );
}

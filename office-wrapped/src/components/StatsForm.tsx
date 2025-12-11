/**
 * Stats Form Component
 * Collects office statistics from the user
 */

'use client';

import React, { useState } from 'react';
import { OfficeStats } from '@/types/stats';

interface StatsFormProps {
  onSubmit: (stats: OfficeStats) => void;
  onGenerateRandom: () => void;
}

interface FormSection {
  title: string;
  emoji: string;
  fields: {
    key: keyof OfficeStats;
    label: string;
    placeholder: string;
    type: 'text' | 'number';
  }[];
}

const formSections: FormSection[] = [
  {
    title: 'About You',
    emoji: '👤',
    fields: [
      { key: 'name', label: 'Your Name', placeholder: 'Enter your name', type: 'text' },
      { key: 'jobTitle', label: 'Job Title', placeholder: 'e.g., Software Engineer', type: 'text' },
    ],
  },
  {
    title: 'Meetings',
    emoji: '📅',
    fields: [
      { key: 'meetingsAttended', label: 'Meetings Attended', placeholder: '0', type: 'number' },
      { key: 'meetingHoursTotal', label: 'Total Meeting Hours', placeholder: '0', type: 'number' },
      { key: 'longestMeeting', label: 'Longest Meeting (minutes)', placeholder: '0', type: 'number' },
      { key: 'meetingsThatCouldBeEmails', label: 'Meetings That Could Be Emails', placeholder: '0', type: 'number' },
    ],
  },
  {
    title: 'Communication',
    emoji: '💬',
    fields: [
      { key: 'emailsSent', label: 'Emails Sent', placeholder: '0', type: 'number' },
      { key: 'emailsReceived', label: 'Emails Received', placeholder: '0', type: 'number' },
      { key: 'slackMessages', label: 'Slack Messages', placeholder: '0', type: 'number' },
      { key: 'unreadEmails', label: 'Current Unread Emails', placeholder: '0', type: 'number' },
    ],
  },
  {
    title: 'Work Habits',
    emoji: '☕',
    fields: [
      { key: 'coffeesCups', label: 'Cups of Coffee', placeholder: '0', type: 'number' },
      { key: 'lateArrivals', label: 'Late Arrivals', placeholder: '0', type: 'number' },
      { key: 'wfhDays', label: 'Work From Home Days', placeholder: '0', type: 'number' },
      { key: 'lunchesAtDesk', label: 'Lunches at Desk', placeholder: '0', type: 'number' },
    ],
  },
  {
    title: 'Fun Stats',
    emoji: '🎯',
    fields: [
      { key: 'excusesUsed', label: 'Excuses Used', placeholder: '0', type: 'number' },
      { key: 'deadlinesMissed', label: 'Deadlines Missed', placeholder: '0', type: 'number' },
      { key: 'spreadsheetsMade', label: 'Spreadsheets Created', placeholder: '0', type: 'number' },
      { key: 'tabsOpenAverage', label: 'Average Browser Tabs Open', placeholder: '0', type: 'number' },
    ],
  },
];

const initialStats: OfficeStats = {
  name: '',
  jobTitle: '',
  meetingsAttended: 0,
  meetingHoursTotal: 0,
  longestMeeting: 0,
  meetingsThatCouldBeEmails: 0,
  emailsSent: 0,
  emailsReceived: 0,
  slackMessages: 0,
  unreadEmails: 0,
  coffeesCups: 0,
  lateArrivals: 0,
  wfhDays: 0,
  lunchesAtDesk: 0,
  excusesUsed: 0,
  deadlinesMissed: 0,
  spreadsheetsMade: 0,
  tabsOpenAverage: 0,
};

export default function StatsForm({ onSubmit, onGenerateRandom }: StatsFormProps) {
  const [stats, setStats] = useState<OfficeStats>(initialStats);
  const [currentSection, setCurrentSection] = useState(0);

  const handleChange = (key: keyof OfficeStats, value: string | number) => {
    setStats((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(stats);
  };

  const currentFormSection = formSections[currentSection];
  const isLastSection = currentSection === formSections.length - 1;
  const isFirstSection = currentSection === 0;

  const canProceed = currentFormSection.fields.every((field) => {
    const value = stats[field.key];
    if (field.type === 'text') {
      return typeof value === 'string' && value.trim() !== '';
    }
    return true; // Numbers can be 0
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          {formSections.map((section, index) => (
            <button
              key={section.title}
              onClick={() => setCurrentSection(index)}
              className={`text-2xl transition-transform hover:scale-110 ${
                index === currentSection ? 'scale-125' : 'opacity-50'
              }`}
              title={section.title}
            >
              {section.emoji}
            </button>
          ))}
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full gradient-primary transition-all duration-300"
            style={{ width: `${((currentSection + 1) / formSections.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Section title */}
      <div className="text-center mb-8 animate-slide-up">
        <span className="text-4xl mb-2 block">{currentFormSection.emoji}</span>
        <h2 className="text-2xl font-bold text-white">{currentFormSection.title}</h2>
      </div>

      {/* Form fields */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {currentFormSection.fields.map((field, index) => (
            <div
              key={field.key}
              className={`animate-slide-up stagger-${index + 1}`}
              style={{ opacity: 0 }}
            >
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {field.label}
              </label>
              <input
                type={field.type}
                value={stats[field.key]}
                onChange={(e) =>
                  handleChange(
                    field.key,
                    field.type === 'number' ? parseInt(e.target.value) || 0 : e.target.value
                  )
                }
                placeholder={field.placeholder}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl 
                         text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 
                         focus:ring-2 focus:ring-purple-500/20 transition-all"
                min={field.type === 'number' ? 0 : undefined}
              />
            </div>
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between gap-4 pt-6">
          <button
            type="button"
            onClick={() => setCurrentSection((prev) => prev - 1)}
            disabled={isFirstSection}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              isFirstSection
                ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
          >
            ← Back
          </button>

          {isLastSection ? (
            <button
              type="submit"
              className="flex-1 px-6 py-3 gradient-primary rounded-xl font-bold text-white 
                       hover:opacity-90 transition-all animate-pulse-glow"
            >
              🎉 Generate My Wrapped!
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentSection((prev) => prev + 1)}
              disabled={!canProceed}
              className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all ${
                canProceed
                  ? 'gradient-primary text-white hover:opacity-90'
                  : 'bg-gray-800 text-gray-600 cursor-not-allowed'
              }`}
            >
              Next →
            </button>
          )}
        </div>
      </form>

      {/* Random stats option */}
      <div className="mt-8 text-center">
        <p className="text-gray-500 text-sm mb-2">Don&apos;t have your stats handy?</p>
        <button
          onClick={onGenerateRandom}
          className="text-purple-400 hover:text-purple-300 text-sm font-medium 
                   underline underline-offset-4 transition-colors"
        >
          Generate random stats for fun →
        </button>
      </div>
    </div>
  );
}

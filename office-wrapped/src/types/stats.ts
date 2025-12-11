/**
 * Office Wrapped 2025 - Stats Types
 * Defines the structure for office statistics
 */

export interface OfficeStats {
  // Basic info
  name: string;
  jobTitle: string;
  
  // Meeting stats
  meetingsAttended: number;
  meetingHoursTotal: number;
  longestMeeting: number; // in minutes
  meetingsThatCouldBeEmails: number;
  
  // Communication stats
  emailsSent: number;
  emailsReceived: number;
  slackMessages: number;
  unreadEmails: number;
  
  // Work habits
  coffeesCups: number;
  lateArrivals: number;
  wfhDays: number;
  lunchesAtDesk: number;
  
  // Fun stats
  excusesUsed: number;
  deadlinesMissed: number;
  spreadsheetsMade: number;
  tabsOpenAverage: number;
}

export interface GeneratedStats {
  stats: OfficeStats;
  personality: PersonalityType;
  topAchievement: Achievement;
  funFacts: string[];
}

export type PersonalityType = 
  | 'meeting-survivor'
  | 'inbox-zero-hero'
  | 'coffee-champion'
  | 'spreadsheet-wizard'
  | 'slack-superstar'
  | 'wfh-warrior'
  | 'deadline-dancer'
  | 'multitasking-master';

export interface Achievement {
  title: string;
  description: string;
  emoji: string;
}

export const PERSONALITY_DETAILS: Record<PersonalityType, { title: string; description: string; emoji: string; color: string }> = {
  'meeting-survivor': {
    title: 'Meeting Survivor',
    description: 'You\'ve mastered the art of nodding while secretly checking Slack',
    emoji: '🎧',
    color: 'from-purple-500 to-pink-500'
  },
  'inbox-zero-hero': {
    title: 'Inbox Zero Hero',
    description: 'Your email game is legendary. Teach us your ways!',
    emoji: '📧',
    color: 'from-blue-500 to-cyan-500'
  },
  'coffee-champion': {
    title: 'Coffee Champion',
    description: 'Fueled by caffeine and pure determination',
    emoji: '☕',
    color: 'from-amber-500 to-orange-500'
  },
  'spreadsheet-wizard': {
    title: 'Spreadsheet Wizard',
    description: 'VLOOKUP? Pivot tables? Child\'s play for you',
    emoji: '📊',
    color: 'from-green-500 to-emerald-500'
  },
  'slack-superstar': {
    title: 'Slack Superstar',
    description: 'Your emoji game is unmatched 💯🔥👀',
    emoji: '💬',
    color: 'from-violet-500 to-purple-500'
  },
  'wfh-warrior': {
    title: 'WFH Warrior',
    description: 'Pants optional, productivity mandatory',
    emoji: '🏠',
    color: 'from-teal-500 to-green-500'
  },
  'deadline-dancer': {
    title: 'Deadline Dancer',
    description: 'Living on the edge... of every deadline',
    emoji: '⏰',
    color: 'from-red-500 to-rose-500'
  },
  'multitasking-master': {
    title: 'Multitasking Master',
    description: '47 tabs open? That\'s just a Tuesday for you',
    emoji: '🎯',
    color: 'from-indigo-500 to-blue-500'
  }
};

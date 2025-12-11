/**
 * Office Wrapped 2025 - Stats Generator
 * Generates fun facts and personality types based on user input
 */

import { 
  OfficeStats, 
  GeneratedStats, 
  PersonalityType, 
  Achievement,
} from '@/types/stats';

/**
 * Determines the user's office personality based on their stats
 */
export function determinePersonality(stats: OfficeStats): PersonalityType {
  const scores: Record<PersonalityType, number> = {
    'meeting-survivor': 0,
    'inbox-zero-hero': 0,
    'coffee-champion': 0,
    'spreadsheet-wizard': 0,
    'slack-superstar': 0,
    'wfh-warrior': 0,
    'deadline-dancer': 0,
    'multitasking-master': 0,
  };

  // Meeting survivor - lots of meetings
  if (stats.meetingsAttended > 200) scores['meeting-survivor'] += 3;
  if (stats.meetingHoursTotal > 300) scores['meeting-survivor'] += 2;
  if (stats.meetingsThatCouldBeEmails > 50) scores['meeting-survivor'] += 2;

  // Inbox zero hero - good email management
  if (stats.unreadEmails < 10) scores['inbox-zero-hero'] += 4;
  if (stats.emailsSent > 1000) scores['inbox-zero-hero'] += 2;

  // Coffee champion
  if (stats.coffeesCups > 500) scores['coffee-champion'] += 4;
  if (stats.coffeesCups > 300) scores['coffee-champion'] += 2;

  // Spreadsheet wizard
  if (stats.spreadsheetsMade > 50) scores['spreadsheet-wizard'] += 4;
  if (stats.spreadsheetsMade > 20) scores['spreadsheet-wizard'] += 2;

  // Slack superstar
  if (stats.slackMessages > 5000) scores['slack-superstar'] += 4;
  if (stats.slackMessages > 2000) scores['slack-superstar'] += 2;

  // WFH warrior
  if (stats.wfhDays > 150) scores['wfh-warrior'] += 4;
  if (stats.wfhDays > 100) scores['wfh-warrior'] += 2;

  // Deadline dancer
  if (stats.deadlinesMissed > 10) scores['deadline-dancer'] += 3;
  if (stats.excusesUsed > 20) scores['deadline-dancer'] += 2;

  // Multitasking master
  if (stats.tabsOpenAverage > 30) scores['multitasking-master'] += 4;
  if (stats.tabsOpenAverage > 15) scores['multitasking-master'] += 2;

  // Find highest scoring personality
  let maxScore = 0;
  let personality: PersonalityType = 'meeting-survivor';
  
  for (const [type, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      personality = type as PersonalityType;
    }
  }

  return personality;
}

/**
 * Generates a top achievement based on stats
 */
export function generateAchievement(stats: OfficeStats): Achievement {
  const achievements: Achievement[] = [];

  if (stats.meetingsAttended > 300) {
    achievements.push({
      title: 'Calendar Tetris Champion',
      description: `Attended ${stats.meetingsAttended} meetings without losing your sanity`,
      emoji: '🏆'
    });
  }

  if (stats.coffeesCups > 600) {
    achievements.push({
      title: 'Certified Barista\'s Best Friend',
      description: `${stats.coffeesCups} cups of coffee. Your bloodstream is now 40% caffeine`,
      emoji: '☕'
    });
  }

  if (stats.emailsSent > 2000) {
    achievements.push({
      title: 'Reply All Survivor',
      description: `Sent ${stats.emailsSent} emails and lived to tell the tale`,
      emoji: '📬'
    });
  }

  if (stats.slackMessages > 10000) {
    achievements.push({
      title: 'Emoji Linguist',
      description: `${stats.slackMessages} Slack messages. You basically invented a new language`,
      emoji: '💬'
    });
  }

  if (stats.spreadsheetsMade > 100) {
    achievements.push({
      title: 'Excel-lent Human',
      description: `Created ${stats.spreadsheetsMade} spreadsheets. Microsoft should sponsor you`,
      emoji: '📊'
    });
  }

  if (stats.wfhDays > 200) {
    achievements.push({
      title: 'Pajama Professional',
      description: `${stats.wfhDays} days of peak WFH performance`,
      emoji: '🏠'
    });
  }

  if (stats.meetingsThatCouldBeEmails > 100) {
    achievements.push({
      title: 'Meeting Skeptic Supreme',
      description: `Correctly identified ${stats.meetingsThatCouldBeEmails} meetings that should've been emails`,
      emoji: '🤔'
    });
  }

  if (stats.tabsOpenAverage > 50) {
    achievements.push({
      title: 'Chrome\'s Worst Nightmare',
      description: `Average of ${stats.tabsOpenAverage} tabs. Your RAM is crying`,
      emoji: '🔥'
    });
  }

  // Default achievement
  if (achievements.length === 0) {
    achievements.push({
      title: 'Office Survivor 2025',
      description: 'Made it through another year. That\'s the real achievement!',
      emoji: '🎉'
    });
  }

  return achievements[Math.floor(Math.random() * achievements.length)];
}

/**
 * Generates fun facts based on stats
 */
export function generateFunFacts(stats: OfficeStats): string[] {
  const facts: string[] = [];

  // Time calculations
  const meetingDays = Math.round(stats.meetingHoursTotal / 8);
  facts.push(`You spent ${stats.meetingHoursTotal} hours in meetings — that's ${meetingDays} full work days! 📅`);

  // Email calculations
  const avgEmailsPerDay = Math.round((stats.emailsSent + stats.emailsReceived) / 260);
  facts.push(`You handled ~${avgEmailsPerDay} emails per work day. Your inbox fears you. 📧`);

  // Coffee facts
  const coffeeGallons = (stats.coffeesCups * 8 / 128).toFixed(1);
  facts.push(`You drank ${coffeeGallons} gallons of coffee — enough to fill a small aquarium ☕🐠`);

  // Slack facts
  if (stats.slackMessages > 1000) {
    const slackWordsEstimate = stats.slackMessages * 8;
    facts.push(`Your ${stats.slackMessages.toLocaleString()} Slack messages = ~${slackWordsEstimate.toLocaleString()} words. That's a novel! 📚`);
  }

  // WFH facts
  if (stats.wfhDays > 50) {
    const pantsOptionalDays = Math.round(stats.wfhDays * 0.7);
    facts.push(`WFH days: ${stats.wfhDays}. Days pants were optional: probably ${pantsOptionalDays} 👖`);
  }

  // Late arrival facts
  if (stats.lateArrivals > 10) {
    facts.push(`Late arrivals: ${stats.lateArrivals}. Traffic was definitely the reason every time 🚗`);
  }

  // Lunch facts
  if (stats.lunchesAtDesk > 100) {
    facts.push(`${stats.lunchesAtDesk} sad desk lunches. Your keyboard has seen things 🥪`);
  }

  // Tab facts
  if (stats.tabsOpenAverage > 20) {
    facts.push(`${stats.tabsOpenAverage} average tabs open. You're basically a browser archaeologist 🗂️`);
  }

  // Meeting that could be emails
  if (stats.meetingsThatCouldBeEmails > 30) {
    const wastedHours = Math.round(stats.meetingsThatCouldBeEmails * 0.5);
    facts.push(`${stats.meetingsThatCouldBeEmails} meetings that could've been emails = ${wastedHours} hours of your life 💀`);
  }

  // Shuffle and return top 5
  return facts.sort(() => Math.random() - 0.5).slice(0, 5);
}

/**
 * Main function to generate all stats and insights
 */
export function generateWrappedStats(stats: OfficeStats): GeneratedStats {
  return {
    stats,
    personality: determinePersonality(stats),
    topAchievement: generateAchievement(stats),
    funFacts: generateFunFacts(stats),
  };
}

/**
 * Generate random sample stats for demo/testing
 */
export function generateRandomStats(name: string = 'Office Worker'): OfficeStats {
  return {
    name,
    jobTitle: ['Software Engineer', 'Product Manager', 'Designer', 'Marketing Manager', 'Data Analyst'][Math.floor(Math.random() * 5)],
    meetingsAttended: Math.floor(Math.random() * 400) + 50,
    meetingHoursTotal: Math.floor(Math.random() * 500) + 100,
    longestMeeting: Math.floor(Math.random() * 180) + 30,
    meetingsThatCouldBeEmails: Math.floor(Math.random() * 150) + 10,
    emailsSent: Math.floor(Math.random() * 3000) + 200,
    emailsReceived: Math.floor(Math.random() * 5000) + 500,
    slackMessages: Math.floor(Math.random() * 15000) + 500,
    unreadEmails: Math.floor(Math.random() * 500),
    coffeesCups: Math.floor(Math.random() * 800) + 100,
    lateArrivals: Math.floor(Math.random() * 30),
    wfhDays: Math.floor(Math.random() * 200) + 20,
    lunchesAtDesk: Math.floor(Math.random() * 200) + 20,
    excusesUsed: Math.floor(Math.random() * 30),
    deadlinesMissed: Math.floor(Math.random() * 15),
    spreadsheetsMade: Math.floor(Math.random() * 100) + 5,
    tabsOpenAverage: Math.floor(Math.random() * 60) + 5,
  };
}

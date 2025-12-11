# Office Wrapped 2025 🏢

A fun web app that generates your "Spotify Wrapped"-style year in review for your office life. Enter your work stats, discover your office personality, and download shareable cards for social media!

## Features

- 🎭 **Office Personality** - Find out if you're a Meeting Survivor, Coffee Champion, Slack Superstar, and more!
- 🏆 **Achievement Unlocks** - Get recognized for your workplace milestones
- 📊 **Stats Overview** - See your meetings, emails, coffees, and more visualized
- 🎯 **Fun Facts** - Discover amusing insights about your work year
- 📱 **Shareable Cards** - Download beautiful cards optimized for social media

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Image Generation**: html-to-image

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Navigate to the project
cd office-wrapped

# Install dependencies
pnpm install

# Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
pnpm build
pnpm start
```

## Usage

1. **Landing Page** - Click "Get Started" or try with random stats
2. **Enter Your Stats** - Fill in your office statistics across 5 categories:
   - About You (name, job title)
   - Meetings (attended, hours, etc.)
   - Communication (emails, Slack messages)
   - Work Habits (coffee, WFH days)
   - Fun Stats (excuses, deadlines, tabs open)
3. **View Your Wrapped** - Navigate through animated screens showing:
   - Your office personality type
   - Top achievement of the year
   - Stats grid
   - Fun facts about your year
4. **Download & Share** - Choose from 3 card styles and download for social media

## Office Personalities

| Personality | Description |
|-------------|-------------|
| 🎧 Meeting Survivor | Master of nodding while secretly checking Slack |
| 📧 Inbox Zero Hero | Email management legend |
| ☕ Coffee Champion | Fueled by caffeine and determination |
| 📊 Spreadsheet Wizard | VLOOKUP and pivot table master |
| 💬 Slack Superstar | Emoji game unmatched |
| 🏠 WFH Warrior | Pants optional, productivity mandatory |
| ⏰ Deadline Dancer | Living on the edge of every deadline |
| 🎯 Multitasking Master | 47 tabs? That's just Tuesday |

## Project Structure

```
office-wrapped/
├── src/
│   ├── app/
│   │   ├── globals.css      # Global styles & animations
│   │   ├── layout.tsx       # Root layout with metadata
│   │   └── page.tsx         # Main page component
│   ├── components/
│   │   ├── ShareableCard.tsx # Download modal with card styles
│   │   ├── StatsDisplay.tsx  # Animated stats presentation
│   │   └── StatsForm.tsx     # Multi-step input form
│   ├── lib/
│   │   └── statsGenerator.ts # Logic for personalities & facts
│   └── types/
│       └── stats.ts         # TypeScript interfaces
├── public/                  # Static assets
├── package.json
└── README.md
```

## License

MIT - Feel free to use, modify, and share!

---

Made with ❤️ for office workers everywhere. Share your #OfficeWrapped2025!

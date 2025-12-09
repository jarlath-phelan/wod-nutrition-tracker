# WOD + Nutrition Tracker

A personal fitness app that combines CrossFit workout tracking with adaptive nutrition coaching. The core insight is that no existing app connects WOD performance, recovery metrics, body weight trends, and caloric intake into a single system that learns and adjusts recommendations over time.

## The Problem

Current solutions are fragmented:
- **Nutrition apps** (MacroFactor, Carbon, RP Diet) adjust calories based on weight trends but don't understand training context
- **WOD trackers** (SugarWOD, BTWB, PushPress Train) log workouts but don't connect to nutrition
- **Wearables** (Whoop, Apple Watch) track recovery/sleep but don't influence nutrition targets
- **No app** takes a photo of a gym whiteboard and extracts the workout automatically

## The Solution

A unified personal dashboard that:
1. **Captures workouts via whiteboard photo** → AI extracts structured workout data
2. **Pulls recovery/sleep data** from Whoop or Apple Health
3. **Tracks food intake** (manual entry or import from other apps via Apple Health)
4. **Monitors weight trends** with trend-smoothing (like MacroFactor's approach)
5. **Adapts calorie/macro targets** based on the relationship between intake, output, recovery, and results

## Features

### 📸 Whiteboard Capture → Workout Logging
Take a photo of your gym's whiteboard and let AI parse it into structured workout data. Handles messy handwriting and CrossFit abbreviations (C2B, T2B, DU, HSPU, etc.).

### 💓 Recovery Integration
- **Whoop API**: Recovery score, sleep performance, HRV, strain score
- **Apple HealthKit**: Weight, sleep data, heart rate, workouts

### 🥗 Nutrition Tracking
- Manual macro entry
- Apple Health integration
- Photo-based food logging (future)

### 📊 Adaptive Algorithm
Weekly check-ins that calculate actual TDEE from the relationship between intake and weight change, with contextual adjustments for training load, recovery, and goals.

### 📈 Analytics Dashboard
- Weight trend charts (raw + smoothed)
- Workout frequency and volume over time
- Recovery trends correlated with training load
- PR tracking for benchmark workouts

## Tech Stack

- **Frontend:** Next.js 14+ with App Router
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Claude API (Anthropic) for image parsing
- **Integrations:** Whoop API (OAuth 2.0), Apple HealthKit
- **Hosting:** Vercel
- **Language:** TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Supabase account
- Anthropic API key
- Whoop account (optional, for recovery integration)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/wod-nutrition-tracker.git
cd wod-nutrition-tracker

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your API keys

# Run database migrations
pnpm db:migrate

# Start development server
pnpm dev
```

### Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key

# Whoop (optional)
WHOOP_CLIENT_ID=your_whoop_client_id
WHOOP_CLIENT_SECRET=your_whoop_client_secret
```

## Roadmap

### Phase 1: Core Logging ✨
- [ ] Whiteboard photo → AI parsing → workout log
- [ ] Manual result entry (time, rounds, load)
- [ ] Basic workout history view
- [ ] Manual weight logging
- [ ] Manual nutrition logging (calories + macros)

### Phase 2: Integrations
- [ ] Whoop OAuth + daily recovery sync
- [ ] Apple HealthKit weight sync
- [ ] Trend weight calculation (7-day smoothed average)

### Phase 3: Adaptive Coaching
- [ ] TDEE calculation from intake vs. weight trend
- [ ] Weekly check-in with calorie/macro adjustment
- [ ] Goal setting (cut/maintain/bulk + rate)
- [ ] Recommendations based on recovery

### Phase 4: Analytics
- [ ] Weight trend charts
- [ ] Workout volume over time
- [ ] PR tracking for benchmarks
- [ ] Recovery ↔ performance correlation

## License

MIT


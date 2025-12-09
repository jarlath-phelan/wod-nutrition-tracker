# WOD + Nutrition Tracker: Project Specification

## Overview

A personal fitness app that combines CrossFit workout tracking with adaptive nutrition coaching. The core insight is that no existing app connects WOD performance, recovery metrics, body weight trends, and caloric intake into a single system that learns and adjusts recommendations over time.

## Problem Statement

Current solutions are fragmented:
- **Nutrition apps** (MacroFactor, Carbon, RP Diet) adjust calories based on weight trends but don't understand training context
- **WOD trackers** (SugarWOD, BTWB, PushPress Train) log workouts but don't connect to nutrition
- **Wearables** (Whoop, Apple Watch) track recovery/sleep but don't influence nutrition targets
- **No app** takes a photo of a gym whiteboard and extracts the workout automatically

## Solution

A unified personal dashboard that:
1. **Captures workouts via whiteboard photo** → AI extracts structured workout data
2. **Pulls recovery/sleep data** from Whoop or Apple Health
3. **Tracks food intake** (manual entry or import from other apps via Apple Health)
4. **Monitors weight trends** with trend-smoothing (like MacroFactor's approach)
5. **Adapts calorie/macro targets** based on the relationship between intake, output, recovery, and results

## Target User

- CrossFit athlete (the developer, initially)
- Vegan diet
- Uses Whoop or Apple Watch Ultra 2
- Gym uses PushPress (no API), so whiteboard capture solves the tracking problem
- Goals: optimize performance, lose some body fat, maintain muscle

---

## Core Features

### 1. Whiteboard Capture → Workout Logging

**Flow:**
1. User takes photo of gym whiteboard
2. AI (Claude API) parses image into structured workout
3. User confirms/edits extracted data
4. User logs their result (time, rounds+reps, load, etc.)

**AI Prompt Considerations:**
- Handle messy handwriting
- Recognize CrossFit abbreviations (C2B, T2B, DU, HSPU, etc.)
- Extract workout type, time domain, movements, reps, loads, scaling options
- Identify benchmark workouts (Girls, Heroes, Games workouts)

### 2. Recovery Integration

**Whoop API** (OAuth 2.0, free for device owners):
- Recovery score (%)
- Sleep performance
- HRV
- Strain score
- Respiratory rate

**Apple HealthKit** (iOS SDK):
- Weight (from smart scale)
- Sleep data
- Heart rate
- Workouts logged by Watch
- Nutrition data (if using another app that writes to Health)

### 3. Nutrition Tracking

**Options:**
- Simple manual macro entry within the app
- Pull from Apple Health (if user logs in another app)
- Barcode scanning (future enhancement)
- Photo-based food logging with AI (future enhancement)

**Key insight from MacroFactor:** Don't use wearable calorie burn estimates—they're unreliable. Instead, calculate actual energy expenditure from the relationship between calories consumed and weight change over time.

### 4. Adaptive Algorithm

**Weekly check-in flow:**
1. Compare average daily intake vs. weight trend
2. Calculate actual TDEE (total daily energy expenditure)
3. Adjust calorie target based on goal (cut/maintain/bulk)
4. Suggest macro split (prioritize protein for vegan athlete)

**Contextual adjustments:**
- Deload week → reduce calories slightly
- Competition prep → adjust carb timing
- Poor recovery week → consider maintenance calories
- High training volume → increase intake

### 5. Analytics Dashboard

- Weight trend chart (raw + smoothed trend line)
- Workout frequency and volume over time
- Recovery trends correlated with training load
- PR tracking for benchmark workouts
- Nutrition compliance visualization

---

## Data Model

### Workout

```json
{
  "workout": {
    "id": "uuid",
    "captured_at": "2026-01-15T09:30:00Z",
    "source_image_url": "s3://...",
    
    "type": "amrap | for_time | emom | max_effort | rounds_for_time | tabata | intervals | other",
    "time_cap_seconds": 720,
    "name": "Fran | null",
    "is_benchmark": true,
    
    "movements": [
      {
        "name": "thruster",
        "reps": 21,
        "load_kg": 43,
        "load_modifier": null,
        "notes": null
      },
      {
        "name": "pull_up",
        "reps": 21,
        "load_kg": null,
        "load_modifier": "bodyweight",
        "notes": null
      }
    ],
    
    "round_scheme": "21-15-9"
  },
  
  "result": {
    "logged_at": "2026-01-15T11:45:00Z",
    
    "score": {
      "time_seconds": 287
    },
    
    "rx": true,
    "scaling_notes": null,
    
    "perceived_effort": 10,
    "notes": "PR by 12 seconds"
  },
  
  "context": {
    "body_weight_kg": 82.5,
    "whoop_recovery_pct": 78,
    "sleep_hours": 7.5,
    "calories_yesterday": 2400,
    "training_day_of_week": 3
  }
}
```

### Score Structures by Workout Type

| Type | Score Structure |
|------|-----------------|
| `for_time` | `{ "time_seconds": 287 }` |
| `amrap` | `{ "rounds": 6, "partial_reps": 8 }` |
| `max_effort` | `{ "load_kg": 140, "reps": 1 }` |
| `emom` | `{ "completed": true, "failed_round": null }` |
| `rounds_for_time` | `{ "time_seconds": 1423 }` |

### Daily Log

```json
{
  "date": "2026-01-15",
  
  "weight_kg": 82.5,
  
  "nutrition": {
    "calories": 2450,
    "protein_g": 180,
    "carbs_g": 280,
    "fat_g": 75,
    "fiber_g": 45
  },
  
  "recovery": {
    "source": "whoop",
    "recovery_pct": 78,
    "hrv_ms": 65,
    "rhr_bpm": 52,
    "sleep_hours": 7.5,
    "sleep_quality_pct": 82
  },
  
  "workout_ids": ["uuid-1"],
  
  "notes": "Rest day tomorrow"
}
```

### Movement Library

Canonical names with aliases for AI parsing:

```json
{
  "movements": {
    "pull_up": {
      "aliases": ["pull-ups", "pullups", "PU", "pull ups"],
      "category": "gymnastics",
      "equipment": ["pull_up_bar"]
    },
    "chest_to_bar": {
      "aliases": ["C2B", "CTB", "chest to bar", "chest-to-bar"],
      "category": "gymnastics",
      "equipment": ["pull_up_bar"]
    },
    "thruster": {
      "aliases": ["thrusters"],
      "category": "weightlifting",
      "equipment": ["barbell", "dumbbell", "kettlebell"]
    },
    "double_under": {
      "aliases": ["DU", "double unders", "dubs", "DUs"],
      "category": "conditioning",
      "equipment": ["jump_rope"]
    }
  }
}
```

---

## Technical Architecture

### Option A: Web App (Simpler)

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js App   │────▶│   Claude API    │     │    Whoop API    │
│   (Frontend +   │     │ (Image Parsing) │     │   (Recovery)    │
│    API Routes)  │     └─────────────────┘     └─────────────────┘
└────────┬────────┘                                      │
         │                                               │
         ▼                                               ▼
┌─────────────────┐                            ┌─────────────────┐
│   PostgreSQL    │◀───────────────────────────│  Scheduled Sync │
│   (Supabase)    │                            │    (Cron Job)   │
└─────────────────┘                            └─────────────────┘
```

### Option B: Native iOS App (Better UX for Photo Capture)

```
┌─────────────────┐     ┌─────────────────┐
│    iOS App      │────▶│   Claude API    │
│  (SwiftUI)      │     │ (Image Parsing) │
└────────┬────────┘     └─────────────────┘
         │
         ├──────────────▶ Apple HealthKit (local)
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│  Backend API    │◀───▶│    Whoop API    │
│  (Node/Python)  │     │                 │
└────────┬────────┘     └─────────────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
└─────────────────┘
```

### Recommended Stack (Web-First MVP)

- **Frontend:** Next.js 14+ with App Router
- **Database:** Supabase (PostgreSQL + Auth + Storage for images)
- **AI:** Claude API (Anthropic) for image parsing
- **Integrations:** Whoop API (OAuth 2.0), Apple HealthKit (if native)
- **Hosting:** Vercel
- **Language:** TypeScript throughout

---

## API Integrations

### Whoop API

**Base URL:** `https://api.prod.whoop.com/developer/v1`

**Auth:** OAuth 2.0 (requires Whoop device + membership)

**Key Endpoints:**
- `GET /cycle` - Physiological cycles
- `GET /recovery` - Recovery scores
- `GET /sleep` - Sleep data
- `GET /workout` - Strain/workouts

**Docs:** https://developer.whoop.com/api/

### Apple HealthKit

**Access:** iOS SDK only (no REST API)

**Key Data Types:**
- `HKQuantityType.bodyMass`
- `HKQuantityType.dietaryEnergyConsumed`
- `HKQuantityType.dietaryProtein`
- `HKCategoryType.sleepAnalysis`
- `HKWorkoutType`

**Docs:** https://developer.apple.com/documentation/healthkit

### Claude API (Image Parsing)

**Model:** claude-sonnet-4-20250514 (or latest with vision)

**Prompt Strategy:**
```
You are parsing a CrossFit gym whiteboard photo. Extract the workout into structured JSON.

Recognize common abbreviations:
- AMRAP = As Many Rounds As Possible
- EMOM = Every Minute On the Minute
- C2B = Chest to Bar
- T2B = Toes to Bar
- DU = Double Unders
- HSPU = Handstand Push-ups
- etc.

Return JSON in this format:
{
  "type": "amrap | for_time | emom | ...",
  "time_cap_seconds": number | null,
  "name": "benchmark name or null",
  "movements": [...]
}

If you cannot parse something clearly, include it in a "raw_text" field and set "confidence": "low".
```

---

## MVP Scope

### Phase 1: Core Logging
- [ ] Whiteboard photo → AI parsing → workout log
- [ ] Manual result entry (time, rounds, load)
- [ ] Basic workout history view
- [ ] Manual weight logging
- [ ] Manual nutrition logging (calories + macros)

### Phase 2: Integrations
- [ ] Whoop OAuth + daily recovery sync
- [ ] Apple HealthKit weight sync (if native app)
- [ ] Trend weight calculation (7-day smoothed average)

### Phase 3: Adaptive Coaching
- [ ] TDEE calculation from intake vs. weight trend
- [ ] Weekly check-in with calorie/macro adjustment
- [ ] Goal setting (cut/maintain/bulk + rate)
- [ ] Simple recommendations based on recovery

### Phase 4: Analytics
- [ ] Weight trend charts
- [ ] Workout volume over time
- [ ] PR tracking for benchmarks
- [ ] Recovery ↔ performance correlation

---

## Open Questions

1. **Web vs Native:** Start with web for faster iteration, or native iOS for better photo/HealthKit UX?

2. **Movement library:** Build from scratch or find an existing CrossFit movement database?

3. **Nutrition entry:** Prioritize simple manual entry, or invest in barcode/photo AI early?

4. **Multi-user:** Build for single user (personal tool) or consider multi-user from start?

5. **Data export:** Support export to other apps (Apple Health, CSV)?

---

## References

- MacroFactor's approach to adaptive TDEE: https://macrofactorapp.com/
- Whoop Developer Docs: https://developer.whoop.com/
- Apple HealthKit: https://developer.apple.com/documentation/healthkit
- SugarWOD API (for movement library reference): https://app.sugarwod.com/developers-api-docs

---

*Generated from a conversation exploring the problem space. Ready for Claude Code to scaffold the repository structure and begin implementation.*

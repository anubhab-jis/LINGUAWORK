# 🌍 LinguaWork

### AI-Powered Career & Language Upskilling for Migrant & Non-Native-Speaking Workers

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://html-app-development-qefv.bolt.host)
[![Built with Bolt](https://img.shields.io/badge/built%20with-Bolt-blue)](https://bolt.new)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)](#-license)

LinguaWork helps migrant workers and non-native English speakers master industry-specific workplace vocabulary and communication through realistic AI-driven roleplay simulations, real-time spoken grammar correction, and verifiable micro-credentials.

---

## 🚀 Live Demo

- **App:** [html-app-development-qefv.bolt.host](https://html-app-development-qefv.bolt.host)
- **Demo video:** _[add link if available]_
- **Demo login:** Click **"Continue with Google"**, or use the seeded demo account (see [Running the Demo](#️-running-the-demo) below).

## 🎯 Problem

Millions of migrant and immigrant workers have strong job skills but are held back by unfamiliarity with industry-specific professional English — the exact phrasing used in a hospital handoff, a construction safety report, or a tech standup. Generic language-learning apps (Duolingo, etc.) teach general vocabulary, not workplace-specific communication, and don't give real-time feedback on how someone actually speaks in a live scenario.

## 💡 Solution

LinguaWork simulates real workplace conversations by industry — **Healthcare, Construction, Tech, Hospitality, Logistics, Retail, Office/Admin, and Trades**. Users speak into the mic, get instant grammar correction with plain-English explanations, converse with an AI "colleague" or "supervisor" NPC, and earn micro-credentials as they progress — building both language confidence and a portfolio of demonstrated readiness.

## ✨ Core Features

| Feature | Description |
|---|---|
| 🗣️ **Workplace Simulations** | Industry-specific roleplay scenarios with live speech-to-text, grammar correction, and AI NPC dialogue |
| 📚 **Vocabulary Trainer** | Spaced-repetition flashcards per industry with pronunciation audio |
| 🏅 **Micro-Credentials** | Earned badges on pathway completion, shown in a 3D trophy case |
| 🤖 **AI Mentor Chat** | Open-ended coaching chat for grammar and workplace-norm questions |
| 🔐 **Google Sign-In** | One-tap auth via Supabase + Google OAuth |
| 💳 **Freemium Model** | 1 free full pathway + previews of others; Razorpay-powered upgrade |
| 🌌 **Immersive 3D UI** | Space-themed "Learning Command Center" dashboard with 3D arena cards, badge reveal animation, and audio-reactive elements |

## 🛠 Tech Stack

**Frontend**
- React + TypeScript
- Tailwind CSS + shadcn/ui
- React Three Fiber + drei (3D scenes)
- Framer Motion (animation)

**Backend / Data**
- Supabase — Postgres, Row-Level Security, Edge Functions, Google OAuth

**AI**
- Google Gemini API (multimodal) — speech transcription, grammar correction, conversational NPCs

**Payments**
- Razorpay (test mode)

**Tooling**
- Google Stitch (UI design) → Bolt (app build)

## 📂 Repo Structure

```
/src
  /pages          → route-level screens (dashboard, simulation, vocab, mentor, etc.)
  /components     → shared UI + 3D components
  /lib
    gemini.ts     → Gemini API client helper
    storage.ts    → progress/state persistence layer
/supabase
  /functions      → edge functions (gemini-simulate, razorpay-order, razorpay-verify)
  /migrations     → SQL schema + RLS policies
  seed.sql        → demo data
```

## ▶️ Running the Demo

1. Open the [live app](https://html-app-development-qefv.bolt.host).
2. Sign in with Google (or use email/password).
3. Go to **Settings → Seed Demo Data** to populate realistic progress, credentials, and vocabulary history instantly (no need to play through the app live).
4. Try a simulation: **Dashboard → Construction → any scenario → hold mic and speak** (or type, if mic access isn't available).
5. Visit **Credentials** to see the 3D badge reveal, and **Upgrade** to try a test-mode Razorpay payment using [Razorpay's published test card numbers](https://razorpay.com/docs/payments/payments/test-card-details/).

## 🧰 Local Setup

```bash
# clone the repo
git clone https://github.com/<your-username>/linguawork.git
cd linguawork

# install dependencies
npm install

# configure environment variables
cp .env.example .env
# fill in SUPABASE_URL, SUPABASE_ANON_KEY, GEMINI_API_KEY, RAZORPAY_KEY_ID

# run the app
npm run dev
```

> Server-side secrets (Gemini API key, Razorpay key secret) belong in Supabase Edge Function secrets, not in `.env` on the client.

## 🔐 Security Notes

- Row-Level Security enabled on all Supabase tables — users can only access their own data.
- All API keys (Gemini, Razorpay) live server-side in Supabase Edge Function secrets, never exposed to the client.
- Razorpay payments are verified server-side via HMAC signature — client success responses are never trusted directly.

## 🗺 Roadmap

- [ ] Real backend-issued, shareable/verifiable credentials (Open Badges standard) for LinkedIn/resume use
- [ ] Employer / workforce-agency dashboard for sponsored cohorts
- [ ] Additional target languages beyond English
- [ ] Native mobile app (iOS/Android)
- [ ] Offline mode for low-connectivity users
- [ ] Multi-language onboarding (native-language UI for first-time users)
- [ ] Analytics dashboard for progress tracking and skill-gap insights
- [ ] Accessibility pass (screen-reader support, captions for audio, keyboard navigation)

## 🤝 Contributing

Contributions are welcome! To propose a change:

1. Fork the repo and create a feature branch (`git checkout -b feature/your-feature`)
2. Commit your changes with clear messages
3. Open a pull request describing what you changed and why

Please open an issue first for larger changes so we can align on approach.

## 👥 Team

- Anuj Turi
- Anubhab Guha Roy
- Aditya Kumar
- Ankur Goswami

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

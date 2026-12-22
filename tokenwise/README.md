# TokenWise

**LLM workload cost estimation and model comparison web app**

**Live demo:** https://tokenwise-nfpm.onrender.com/

## Overview

TokenWise helps users estimate LLM API costs, compare supported models, and explore possible savings from model selection, prompt caching, batching, and routing. Users can enter workload information manually or describe it in English.

## Features

- Monthly cost estimates for supported OpenAI and Anthropic models
- Model comparisons and estimated monthly/annual savings
- Workload optimization estimates for caching and batching
- Basic quality-preference and routing scenarios
- Multiple-workload support
- Rule-based English workload parser as an offline fallback
- Optional OpenAI-powered workload extraction, **only when API access and credits are available**
- Email-based workload report saving and report links (prototype)
- Automated cost-engine tests

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Validation:** Zod
- **Database:** libSQL / local SQLite
- **AI integration:** OpenAI API, with a separate rule-based fallback
- **Deployment:** Render web service

## Local Setup

Requirements: Node.js and npm.

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3001` to test the production-style build. For development with Vite and the Express backend, use the scripts configured in `package.json` or start the two processes separately:

```bash
npm run dev
```

In another terminal:

```bash
npx tsx server/index.ts
```

Vite typically serves the development frontend at `http://localhost:5173`.

### Environment variables

Create an untracked `.env` in the project directory if you intend to use the OpenAI API:

```dotenv
OPENAI_API_KEY=your_key_here
```

Do **not** commit `.env` or distribute API credentials. The OpenAI-powered extraction endpoint requires a valid key and available API credits. The rule-based local parser remains a separate fallback; it is **not** an AI model.

Optional: `PORT` sets the Express listening port and `DB_PATH` sets the local database file path.

## Validation

```bash
npm run build
npm run lint
npm run test
```

## Important Limitations

- Cost calculations are **estimates**, not a provider invoice. Model pricing must be checked against current provider rates.
- The rule-based parser recognizes limited English patterns and supported models. Review autofilled values before calculating.
- The report view currently displays saved workload inputs, not a complete downloadable savings report.
- Saved report links are accessible to anyone who has the link; do not enter sensitive workload information.
- The free Render deployment uses **ephemeral local storage**, so saved SQLite reports may disappear after spin-down, restart, or redeploy. Email capture and report storage are a **prototype**, not suitable for collecting real user data on this deployment.
- Live OpenAI extraction is not verified because API credits are exhausted. Use the manual form or local parser for demos.

## Demo Checklist

1. Enter a workload manually and calculate monthly cost.
2. Compare models and review potential savings.
3. Try an English description with a supported model, request count, and input/output token counts.
4. Review cache/batch optimization scenarios.
5. In a local demo, save a test report and open its generated link.

## Author

**Amit Rathore**  
Computer Science graduate  

## Disclaimer

TokenWise is a portfolio/internship assignment prototype. It should not be treated as a production billing or confidential report management system.

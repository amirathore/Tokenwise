# TokenWise Architecture

## Overview
TokenWise is an LLM API cost estimation and optimization application.

## Technology Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express
- AI Integration: OpenAI SDK
- Validation: Zod
- Database dependency: libSQL

## Cost Calculation Engine
Location: src/assets/utils/costEngine.ts

The engine provides:
1. Monthly cost estimation
2. Model cost comparison
3. Caching optimization
4. Batch processing optimization
5. Quality-aware recommendations
6. Intelligent routing scenarios

## Pricing
Model prices are stored in MODEL_PRICES.

Prices are expressed in USD per million tokens.

## Limitations
- Pricing must be verified against official provider documentation.
- Savings are estimates, not guaranteed results.
- Quality recommendations use predefined rules rather than benchmark evaluations.

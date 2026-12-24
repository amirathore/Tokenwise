# TokenWise Model Tiers

## Supported Models

### OpenAI
- GPT-4.1
- GPT-4.1 mini

### Anthropic
- Claude Opus 4.6
- Claude Sonnet 4.6
- Claude Haiku 4.5

## Model Comparison
The cost engine compares models within the same provider.

## Quality Preferences
Supported quality preferences include:
- frontier
- good-enough
- cheapest

## Recommendation Logic
Frontier preference retains the current model.

Cheapest preference selects a cheaper available model when one exists.

Good-enough preference applies conservative restrictions for code and agentic tasks.

## Disclaimer
These are application recommendation rules, not independent quality benchmark results.

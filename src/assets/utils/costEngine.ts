export type ModelPrice = {
  input: number;
  output: number;
  cachedInput: number;
};

// Prices in USD per 1 million tokens.
// Verify against official pricing before submission.
export const MODEL_PRICES: Record<string, ModelPrice> = {
  "GPT-4.1": {
    input: 2.0,
    output: 8.0,
    cachedInput: 0.5,
  },

  "GPT-4.1 mini": {
    input: 0.4,
    output: 1.6,
    cachedInput: 0.1,
  },

  "Claude Opus 4.6": {
    input: 5.0,
    output: 25.0,
    cachedInput: 0.5,
  },

  "Claude Sonnet 4.6": {
    input: 3.0,
    output: 15.0,
    cachedInput: 0.3,
  },

  "Claude Haiku 4.5": {
    input: 1.0,
    output: 5.0,
    cachedInput: 0.1,
  },
};

export type CostInput = {
  requests: number;
  inputTokens: number;
  outputTokens: number;
};

export function calculateMonthlyCost(
  workload: CostInput,
  model: string
): number {
  const price = MODEL_PRICES[model];

  if (!price) {
    throw new Error(`Pricing unavailable for ${model}`);
  }

  const { requests, inputTokens, outputTokens } = workload;

  if (
    ![requests, inputTokens, outputTokens].every(
      (value) =>
        Number.isSafeInteger(value) &&
        value > 0
    )
  ) {
    throw new Error(
      "Please enter valid positive whole numbers."
    );
  }

  const monthlyInputTokens = requests * inputTokens;
  const monthlyOutputTokens = requests * outputTokens;

  if (
    !Number.isSafeInteger(monthlyInputTokens) ||
    !Number.isSafeInteger(monthlyOutputTokens)
  ) {
    throw new Error("Token usage is too large.");
  }

  const inputCost =
    (monthlyInputTokens / 1_000_000) * price.input;

  const outputCost =
    (monthlyOutputTokens / 1_000_000) * price.output;

  return inputCost + outputCost;
}

export function compareModels(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  currentModel: string
) {
  const workload = {
    requests,
    inputTokens,
    outputTokens,
  };

  const currentCost = calculateMonthlyCost(
    workload,
    currentModel
  );

  // Compare only models within the same provider.
  const modelGroups = [
    ["GPT-4.1", "GPT-4.1 mini"],
    [
      "Claude Opus 4.6",
      "Claude Sonnet 4.6",
      "Claude Haiku 4.5",
    ],
  ];

  const group = modelGroups.find((models) =>
    models.includes(currentModel)
  );

  if (!group) {
    throw new Error(
      `No comparison options configured for ${currentModel}`
    );
  }

  const options = group.map((model) => ({
    model,
    cost: calculateMonthlyCost(workload, model),
  }));

  options.sort((a, b) => a.cost - b.cost);

  const cheapest = options[0];

  // Never claim savings if the current model is cheaper.
  const alternativeModel = cheapest.model;
  const alternativeCost = cheapest.cost;

  const monthlySavings = Math.max(
    0,
    currentCost - alternativeCost
  );

  return {
    currentModel,
    alternativeModel,
    currentCost,
    alternativeCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
  };
}



export type OptimizationInput = CostInput & {
  cachePercent: number;
  batchPercent: number;
};

export function calculateOptimization(
  workload: OptimizationInput,
  model: string
) {
  const price = MODEL_PRICES[model];

  if (!price) {
    throw new Error(`Pricing unavailable for ${model}`);
  }

  const {
    requests,
    inputTokens,
    outputTokens,
    cachePercent,
    batchPercent,
  } = workload;

  if (
    ![requests, inputTokens, outputTokens].every(
      (value) => Number.isSafeInteger(value) && value > 0
    ) ||
    ![cachePercent, batchPercent].every(
      (value) =>
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 100
    )
  ) {
    throw new Error("Please enter valid workload values.");
  }

  const currentCost = calculateMonthlyCost(workload, model);

  const monthlyInputTokens = requests * inputTokens;

  const inputCost =
    (monthlyInputTokens / 1_000_000) * price.input;

  // Estimated cache-read savings
  const cachedShare = cachePercent / 100;

  const cachingSavings =
    inputCost *
    cachedShare *
    (1 - price.cachedInput / price.input);

  // Estimate after caching, so savings are not double-counted.
  const costAfterCaching = currentCost - cachingSavings;

  // Assumed 50% batch discount on eligible traffic.
  const batchShare = batchPercent / 100;

  const batchSavings =
    costAfterCaching * batchShare * 0.5;

  const optimizedCost =
    costAfterCaching - batchSavings;

  return {
    currentCost,
    cachingSavings,
    batchSavings,
    optimizedCost,
    monthlySavings: currentCost - optimizedCost,
    annualSavings: (currentCost - optimizedCost) * 12,
  };
}

export function compareWithQuality(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  currentModel: string,
  task: string,
  quality: string
) {
  const workload = {
    requests,
    inputTokens,
    outputTokens,
  };

  const currentCost = calculateMonthlyCost(
    workload,
    currentModel
  );

  const groups: Record<string, string[]> = {
    "GPT-4.1": ["GPT-4.1", "GPT-4.1 mini"],
    "GPT-4.1 mini": ["GPT-4.1", "GPT-4.1 mini"],

    "Claude Opus 4.6": [
      "Claude Opus 4.6",
      "Claude Sonnet 4.6",
      "Claude Haiku 4.5",
    ],

    "Claude Sonnet 4.6": [
      "Claude Opus 4.6",
      "Claude Sonnet 4.6",
      "Claude Haiku 4.5",
    ],

    "Claude Haiku 4.5": [
      "Claude Opus 4.6",
      "Claude Sonnet 4.6",
      "Claude Haiku 4.5",
    ],
  };

  const availableModels = groups[currentModel];

  if (!availableModels) {
    throw new Error(
      `Quality comparison unavailable for ${currentModel}`
    );
  }

  let alternativeModel = currentModel;

  if (quality !== "frontier") {
    const candidates = availableModels
      .filter((model) => MODEL_PRICES[model])
      .map((model) => ({
        model,
        cost: calculateMonthlyCost(workload, model),
      }))
      .sort((a, b) => a.cost - b.cost);

    // Be conservative for complex tasks.
    if (
      quality === "cheapest" ||
      (quality === "good-enough" &&
        task !== "agentic" &&
        task !== "code")
    ) {
      const cheapest = candidates[0];

      if (cheapest.cost < currentCost) {
        alternativeModel = cheapest.model;
      }
    }
  }

  const alternativeCost = calculateMonthlyCost(
    workload,
    alternativeModel
  );

  const monthlySavings = Math.max(
    0,
    currentCost - alternativeCost
  );

  return {
    currentModel,
    alternativeModel,
    currentCost,
    alternativeCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
  };
}

export function calculateRoutingScenario(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  currentModel: string,
  task: string,
  quality: string
) {
  const workload = {
    requests,
    inputTokens,
    outputTokens,
  };

  const currentCost = calculateMonthlyCost(
    workload,
    currentModel
  );

  // Assumption: 30% requests are easy.
  const assumedEasyShare = 0.30;

  const eligibleTasks = [
    "chat",
    "classification",
    "summarization",
    "rag",
  ];

  const eligible =
    quality !== "frontier" &&
    eligibleTasks.includes(task);

  const comparison = compareWithQuality(
    requests,
    inputTokens,
    outputTokens,
    currentModel,
    task,
    "cheapest"
  );

  const cheaperModel = comparison.alternativeModel;

  const effectiveShare =
    eligible && cheaperModel !== currentModel
      ? assumedEasyShare
      : 0;

  const routingSavings =
    Math.max(
      0,
      currentCost - comparison.alternativeCost
    ) * effectiveShare;

  return {
    currentModel,
    cheaperModel,
    routedPercent: effectiveShare * 100,
    currentCost,
    routingSavings,
    routedCost: currentCost - routingSavings,
    annualRoutingSavings: routingSavings * 12,
  };
}
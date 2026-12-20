import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateMonthlyCost,
  compareModels,
  calculateOptimization,
} from "../src/assets/utils/costEngine";

const workload = {
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
};

test("GPT-4.1 monthly cost is $60", () => {
  const cost = calculateMonthlyCost(workload, "GPT-4.1");

  assert.equal(cost, 60);
});

test("GPT-4.1 mini monthly cost is $12", () => {
  const cost = calculateMonthlyCost(
    workload,
    "GPT-4.1 mini"
  );

  assert.equal(cost, 12);
});

test("Model comparison calculates $48 savings", () => {
  const result = compareModels(
    10000,
    1000,
    500,
    "GPT-4.1"
  );

  assert.equal(result.monthlySavings, 48);
});

test("Annual savings are calculated correctly", () => {
  const result = compareModels(
    10000,
    1000,
    500,
    "GPT-4.1"
  );

  assert.equal(result.annualSavings, 576);
});

test("Invalid model throws an error", () => {
  assert.throws(() => {
    calculateMonthlyCost(workload, "Invalid Model");
  });
});

test("Negative requests throw an error", () => {
  assert.throws(() => {
    calculateMonthlyCost(
      { ...workload, requests: -100 },
      "GPT-4.1"
    );
  });
});

test("Caching and batch savings total $18", () => {
  const result = calculateOptimization(
    {
      ...workload,
      cachePercent: 50,
      batchPercent: 40,
    },
    "GPT-4.1"
  );

  assert.equal(result.monthlySavings, 18);
});

test("Optimized cost is $42", () => {
  const result = calculateOptimization(
    {
      ...workload,
      cachePercent: 50,
      batchPercent: 40,
    },
    "GPT-4.1"
  );

  assert.equal(result.optimizedCost, 42);
});
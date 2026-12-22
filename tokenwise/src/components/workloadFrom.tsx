import {
  calculateMonthlyCost,
  compareModels,
  calculateOptimization,
  compareWithQuality,
  calculateRoutingScenario,
} from "../assets/utils/costEngine";
import { useEffect, useState } from "react";


type Workload = {
  id: string;
  provider: string;
  model: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: string;
  quality: string;
  cachePercent: string;
  batchPercent: string;
};

const models: Record<string, string[]> = {
  
  OpenAI: ["GPT-4.1", "GPT-4.1 mini", "GPT-4.1 nano"],
Anthropic: [
  "Claude Opus 4.6",
  "Claude Sonnet 4.6",
  "Claude Haiku 4.5",
],  Google: ["Gemini Pro", "Gemini Flash", "Gemini Flash-Lite"],
  Mistral: ["Mistral Large", "Mistral Small", "Ministral"],
  DeepSeek: ["DeepSeek Chat", "DeepSeek Reasoner"],
  "Hosted Open-Weight": ["Llama (hosted)"],
};

const createWorkload = (): Workload => ({
  id: crypto.randomUUID(),
  provider: "OpenAI",
  model: "GPT-4.1",
  requests: "",
  inputTokens: "",
  outputTokens: "",
  task: "chat",
  quality: "good-enough",
  cachePercent: "0",
  batchPercent: "0",
});

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080d1c] p-3 text-white outline-none focus:border-blue-500";

const labelClass = "mb-2 block text-sm text-gray-300";



function loadWorkloads(): Workload[] {
    try {
    const saved = localStorage.getItem("tokenwise-workloads");

    if (!saved) return [createWorkload()];

    const parsed: unknown = JSON.parse(saved);

    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (item) =>
          item !== null &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          Object.keys(createWorkload()).every(
            (key) => typeof item[key] === "string"
          )
      )
    ) 
    {
      return parsed as Workload[];
    }
  } catch {
    // Invalid saved data uses a fresh form.
  }

  

  return [createWorkload()];
}


export default function WorkloadForm() {
    function parseLocalWorkload(text: string): Workload | null {
  const description = text.trim();

  // Identify a supported model
  const allModels = Object.entries(models)
    .flatMap(([provider, names]) =>
      names.map((model) => ({ provider, model }))
    )
    .sort((a, b) => b.model.length - a.model.length);

  const selected = allModels.find(({ model }) =>
    description.toLowerCase().includes(model.toLowerCase())
  );

  if (!selected) return null;

  // Extract numbers from the description
  const readNumber = (patterns: RegExp[]): number => {
    for (const pattern of patterns) {
      const match = description.match(pattern);

      if (match) {
        return Number(match[1].replace(/,/g, ""));
      }
    }

    return 0;
  };

  const requests = readNumber([
    /([\d,]+)\s+(?:customer\s+support\s+)?(?:chats?|requests?|calls?)\s+(?:every|per|a)\s+month/i,
    /(?:monthly\s+requests?|requests?\s+per\s+month)\s*[:=]?\s*([\d,]+)/i,
  ]);

  const inputTokens = readNumber([
    /([\d,]+)\s+input\s+tokens?/i,
    /input\s+tokens?\s*[:=]?\s*([\d,]+)/i,
  ]);

  const outputTokens = readNumber([
    /([\d,]+)\s+output\s+tokens?/i,
    /output\s+tokens?\s*[:=]?\s*([\d,]+)/i,
  ]);

  // Don't populate the form with invalid usage.
  if (
    [requests, inputTokens, outputTokens].some(
      (value) => !Number.isSafeInteger(value) || value <= 0
    )
  ) {
    return null;
  }

  // Identify quality preference
  let quality = "good-enough";

  if (/frontier|highest quality|best quality/i.test(description)) {
    quality = "frontier";
  } else if (/cheapest|lowest cost/i.test(description)) {
    quality = "cheapest";
  }

  // Identify task type
  let task = "chat";

  if (/summariz/i.test(description)) {
    task = "summarization";
  } else if (/classif|extract/i.test(description)) {
    task = "classification";
  } else if (/code|coding/i.test(description)) {
    task = "code";
  } else if (/retrieval|rag/i.test(description)) {
    task = "rag";
  } else if (/agentic|multi.step/i.test(description)) {
    task = "agentic";
  }

  return {
    id: crypto.randomUUID(),
    provider: selected.provider,
    model: selected.model,
    requests: String(requests),
    inputTokens: String(inputTokens),
    outputTokens: String(outputTokens),
    task,
    quality,
    cachePercent: "0",
    batchPercent: "0",
  };
}
  const [workloads, setWorkloads] = useState<Workload[]>(
    loadWorkloads
  );

  const [message, setMessage] = useState("");
  const [aiDescription, setAiDescription] = useState("");
const [aiLoading, setAiLoading] = useState(false);
const [email, setEmail] = useState("");
const [savingReport, setSavingReport] = useState(false);
const [emailConsent, setEmailConsent] = useState(false);
const [saveMessage, setSaveMessage] = useState("");
const [reportLink, setReportLink] = useState("");

const [comparisonResult, setComparisonResult] = useState<
  ReturnType<typeof compareModels> | null
>(null);
const [multipleResults, setMultipleResults] = useState<
  ReturnType<typeof compareModels>[]
>([]);
const [optimizationResults, setOptimizationResults] = useState<
  ReturnType<typeof calculateOptimization>[]
>([]);
const [routingResults, setRoutingResults] = useState<
  ReturnType<typeof calculateRoutingScenario>[]
>([]);
useEffect(() => {
  try {
    localStorage.setItem(
      "tokenwise-workloads",
      JSON.stringify(workloads)
    );
  } catch (error) {
    console.error("Failed to save workloads:", error);
  }
}, [workloads]);

  const updateWorkload = (
    id: string,
    field: keyof Workload,
    value: string
  ) => {
    setRoutingResults([]);
    setOptimizationResults([]);
    setMultipleResults([]);
    setMessage("");
    setComparisonResult(null);
    setWorkloads((previous) =>
      previous.map((workload) => {
        if (workload.id !== id) return workload;

        if (field === "provider") {
          return {
            ...workload,
            provider: value,
            model: models[value][0],
          };
        }

        return { ...workload, [field]: value };
      })
    );
  };

  const addWorkload = () => {
    setRoutingResults([]);
    setOptimizationResults([]);
    setMultipleResults([]);
    setComparisonResult(null);
    setWorkloads((previous) => [
      ...previous,
      createWorkload(),
    ]);
    setMessage("");
  };


  const removeWorkload = (id: string) => {
    setRoutingResults([]);
    setOptimizationResults([]);
    setMultipleResults([]);
    setComparisonResult(null);
    setWorkloads((previous) =>
      previous.length > 1
        ? previous.filter((workload) => workload.id !== id)
        : previous
    );
    setMessage("");
  };

const validate = () => {
  console.log("Calculate button clicked!");

  try {
    const costs = workloads.map((w) =>
      calculateMonthlyCost(
        {
          requests: Number(w.requests),
          inputTokens: Number(w.inputTokens),
          outputTokens: Number(w.outputTokens),
        },
        w.model
      )
    );

    const total = costs.reduce((sum, cost) => sum + cost, 0);

    setMessage(`Estimated Monthly Cost: $${total.toFixed(2)}`);
  } catch (error) {
    console.error("Calculation error:", error);

    setMessage(
      error instanceof Error
        ? error.message
        : "Calculation failed"
    );
  }
};

const showComparison = () => {
  try {
    setRoutingResults([]);
    setMessage("");
    setComparisonResult(null);
    setMultipleResults([]);

    const results = workloads.map((w, index) => {
      const requests = Number(w.requests);
      const inputTokens = Number(w.inputTokens);
      const outputTokens = Number(w.outputTokens);

      const values = [
        w.requests,
        w.inputTokens,
        w.outputTokens,
      ];

      if (
        values.some((value) => value.trim() === "") ||
        [requests, inputTokens, outputTokens].some(
          (value) =>
            !Number.isFinite(value) || value < 0
        ) ||
        !Number.isInteger(requests) ||
        !Number.isInteger(inputTokens) ||
        !Number.isInteger(outputTokens)
      ) {
        throw new Error(
          `Please enter valid non-negative whole numbers for Workload ${index + 1}.`
        );
      }

      const result = compareWithQuality(
  requests,
  inputTokens,
  outputTokens,
  w.model,
  w.task,
  w.quality
);

      if (
        !Number.isFinite(result.currentCost) ||
        !Number.isFinite(result.alternativeCost) ||
        !Number.isFinite(result.monthlySavings) ||
        !Number.isFinite(result.annualSavings)
      ) {
        throw new Error(
          `Invalid calculation for Workload ${index + 1}.`
        );
      }

      return result;
    });


    setMultipleResults(results);
    const routing = workloads.map((w) =>
  calculateRoutingScenario(
    Number(w.requests),
    Number(w.inputTokens),
    Number(w.outputTokens),
    w.model,
    w.task,
    w.quality
  )
);

setRoutingResults(routing);

    if (results.length === 1) {
      setComparisonResult(results[0]);
    }

    setMessage("Cost comparison completed successfully!");

  } catch (error) {
    setRoutingResults([]);
    setMultipleResults([]);
    setComparisonResult(null);

    setMessage(
      error instanceof Error
        ? error.message
        : "Comparison failed."
    );
  }
};

const totals = multipleResults.reduce(
  (acc, result) => ({
    currentCost:
      acc.currentCost + result.currentCost,

    optimizedCost:
      acc.optimizedCost + result.alternativeCost,

    monthlySavings:
      acc.monthlySavings + result.monthlySavings,

    annualSavings:
      acc.annualSavings + result.annualSavings,
  }),
  {
    currentCost: 0,
    optimizedCost: 0,
    monthlySavings: 0,
    annualSavings: 0,
  }
);

const runOptimization = () => {
  try {
    const results = workloads.map((w) =>
      calculateOptimization(
        {
          requests: Number(w.requests),
          inputTokens: Number(w.inputTokens),
          outputTokens: Number(w.outputTokens),
          cachePercent: Number(w.cachePercent),
          batchPercent: Number(w.batchPercent),
        },
        w.model
      )
    );

    setOptimizationResults(results);
    setMessage("Optimization completed successfully!");
  } catch (error) {
    setOptimizationResults([]);

    setMessage(
      error instanceof Error
        ? error.message
        : "Optimization failed."
    );
  }
};
const parseWithAI = async () => {
  if (
    aiLoading ||
    aiDescription.trim().length < 10 ||
    aiDescription.length > 2000
  ) {
    setMessage("Please enter 10 to 2000 characters.");
    return;
  }

  setAiLoading(true);
  setMessage("");

  try {
    const response = await fetch("/api/parse-workload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: aiDescription.trim(),
      }),
    });

if (!response.ok) {
  throw new Error(
    `API request failed. HTTP status: ${response.status}`
  );
}

const contentType =
  response.headers.get("content-type") || "";

if (!contentType.includes("application/json")) {
  throw new Error(
    "API returned non-JSON data. Check backend endpoint."
  );
}

const data: unknown = await response.json();

    if (
      !response.ok ||
      !data ||
      typeof data !== "object" ||
      !("workloads" in data) ||
      !Array.isArray(data.workloads)
    ) {
      throw new Error("AI extraction failed.");
    }

    const supportedModels = Object.values(models).flat();

    const extracted = data.workloads;

    if (
      extracted.length < 1 ||
      extracted.length > 5
    ) {
      throw new Error("Invalid number of workloads.");
    }

    const values = extracted.map((item: unknown) => {
      if (
        !item ||
        typeof item !== "object"
      ) {
        throw new Error("Invalid AI response.");
      }

      const w = item as Record<string, unknown>;

      const numericFields = [
        "requests",
        "inputTokens",
        "outputTokens",
        "cachePercent",
        "batchPercent",
      ];

      if (
        typeof w.provider !== "string" ||
        typeof w.model !== "string" ||
        !models[w.provider]?.includes(w.model) ||
        !supportedModels.includes(w.model) ||
        typeof w.task !== "string" ||
        typeof w.quality !== "string" ||
        ![
          "chat",
          "classification",
          "summarization",
          "code",
          "rag",
          "agentic",
        ].includes(w.task) ||
        ![
          "frontier",
          "good-enough",
          "cheapest",
        ].includes(w.quality) ||
        numericFields.some(
          (field) =>
            typeof w[field] !== "number" ||
            !Number.isFinite(w[field]) ||
            (w[field] as number) < 0 ||
            (w[field] as number) > (
              field === "cachePercent" ||
              field === "batchPercent"
                ? 100
                : Number.MAX_SAFE_INTEGER
            )
        ) ||
        ["requests", "inputTokens", "outputTokens"].some(
          (field) => !Number.isSafeInteger(w[field])
        )
      ) {
        throw new Error("Invalid AI workload values.");
      }

      return {
        id: crypto.randomUUID(),
        provider: w.provider,
        model: w.model,
        requests: String(w.requests),
        inputTokens: String(w.inputTokens),
        outputTokens: String(w.outputTokens),
        task: w.task,
        quality: w.quality,
        cachePercent: String(w.cachePercent),
        batchPercent: String(w.batchPercent),
      } as Workload;
    });

    setComparisonResult(null);
    setMultipleResults([]);
    setOptimizationResults([]);
    setRoutingResults([]);

    setWorkloads(values);

    setMessage(
      "AI extracted your workload. Review all fields before calculating. Zero values may mean missing information."
    );

} catch (error) {
  console.error("AI Extraction Error:", error);

  // Try the free local parser when AI is unavailable.
  const localResult = parseLocalWorkload(aiDescription);

  if (localResult) {
    setWorkloads([localResult]);

    setComparisonResult(null);
    setMultipleResults([]);
    setOptimizationResults([]);
    setRoutingResults([]);

    setMessage(
      "Local parser filled your workload. " +
      "This is a rule-based fallback, not AI extraction. " +
      "Please review every field before calculating."
    );
  } else {
    setMessage(
      "AI unavailable. Local parser could not understand " +
      "the description. Please enter a supported model, " +
      "monthly requests, input tokens and output tokens."
    );
  }
} finally {
  setAiLoading(false);
}
};

const saveReport = async () => {
  if (savingReport) return;

  setSaveMessage("");
  setReportLink("");
  if (!email.trim() || !emailConsent) {
    setSaveMessage(
      "Enter your email and agree to save the report."
    );
    return;
  }

  const prepared = workloads.map((w) => ({
    provider: w.provider,
    model: w.model,
    requests: Number(w.requests),
    inputTokens: Number(w.inputTokens),
    outputTokens: Number(w.outputTokens),
    task: w.task,
    quality: w.quality,
    cachePercent: Number(w.cachePercent),
    batchPercent: Number(w.batchPercent),
  }));

  if (
    workloads.length > 5 ||
    workloads.some(
      (w) =>
        !w.requests.trim() ||
        !w.inputTokens.trim() ||
        !w.outputTokens.trim()
    ) ||
    prepared.some(
      (w) =>
        ![
          w.requests,
          w.inputTokens,
          w.outputTokens,
        ].every(
          (value) =>
            Number.isSafeInteger(value) && value > 0
        ) ||
        ![w.cachePercent, w.batchPercent].every(
          (value) =>
            Number.isFinite(value) &&
            value >= 0 &&
            value <= 100
        )
    )
  ) {
    setSaveMessage(
      "Please enter valid values for 1 to 5 workloads."
    );
    return;
  }

  setSavingReport(true);

  try {
    const response = await fetch("/api/save-report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        workloads: prepared,
      }),
    });

const responseText = await response.text();

if (!responseText.trim()) {
  throw new Error(
    `Server returned an empty response. HTTP ${response.status}`
  );
}

let data: {
  success?: boolean;
  error?: string;
  reportId?: string;
};

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Server returned invalid JSON. HTTP ${response.status}`
  );
}

if (!response.ok || !data.success) {
  throw new Error(
    data.error || `Failed to save report. HTTP ${response.status}`
  );
}
    setReportLink(
  `${window.location.origin}/api/report/${data.reportId}`
);
    setSaveMessage(
      "Your workload report was saved successfully!"
    );

  } catch (error) {
    setSaveMessage(
      error instanceof Error
        ? error.message
        : "Unable to save report."
    );
  } finally {
    setSavingReport(false);
  }
};


  return (
    <section className="space-y-6">   
    <div className="rounded-2xl border border-blue-500/30 bg-[#111a2e] p-6">

  <h3 className="text-2xl font-bold text-white">
    Describe Your AI Workload
  </h3>

  <p className="mt-2 text-sm text-gray-400">
    Describe your AI usage in plain English.
    AI will try to fill the workload form.
    Review all values before calculating.
  </p>

  <textarea
    aria-label="Describe your AI workload"
    value={aiDescription}
    onChange={(e) =>
      setAiDescription(e.target.value)
    }
    maxLength={2000}
    rows={5}
    placeholder="I use GPT-4.1 for 10,000 chats per month..."
    className="mt-5 w-full rounded-xl border border-white/10 bg-[#080d1c] p-4 text-white outline-none focus:border-blue-500"
  />

  <button
    type="button"
    onClick={parseWithAI}
    disabled={aiLoading}
    className="mt-4 w-full rounded-xl bg-blue-600 p-4 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {aiLoading
      ? "Analyzing Workload..."
      : "Analyze with AI →"}
  </button>

</div>
      <div className="text-center">
        <h2 className="text-3xl font-bold">
          AI Workload Calculator
        </h2>
        <p className="mt-3 text-gray-400">
          Add your AI workloads to discover
          potential savings.
        </p>
      </div>

      {workloads.map((workload, index) => (
        <div
          key={workload.id}
          className="rounded-2xl border border-white/10 bg-[#111a2e] p-6"
        >
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-semibold">
              Workload {index + 1}
            </h3>

            {workloads.length > 1 && (
              <button
                type="button"
                onClick={() => removeWorkload(workload.id)}
                className="text-sm text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className={labelClass}>AI Provider</label>
              <select
                aria-label={`Workload ${index + 1} provider`}
                className={inputClass}
                value={workload.provider}
                onChange={(e) =>
                  updateWorkload(workload.id, "provider", e.target.value)
                }
              >
                {Object.keys(models).map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>AI Model</label>
              <select
                aria-label={`Workload ${index + 1} model`}
                className={inputClass}
                value={workload.model}
                onChange={(e) =>
                  updateWorkload(workload.id, "model", e.target.value)
                }
              >
                {models[workload.provider].map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            {(
              [
                ["requests", "Monthly Requests"],
                ["inputTokens", "Average Input Tokens"],
                ["outputTokens", "Average Output Tokens"],
                ["cachePercent", "Repeated Input Prefix (%)"],
                ["batchPercent", "Batch-Eligible Requests (%)"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className={labelClass}>{label}</label>
                <input
                  aria-label={`Workload ${index + 1} ${label}`}
                  type="number"
                  min={0}
                  max={
                    field === "cachePercent" ||
                    field === "batchPercent"
                      ? 100
                      : undefined
                  }
                  step="any"
                  className={inputClass}
                  value={workload[field]}
                  onChange={(e) =>
                    updateWorkload(workload.id, field, e.target.value)
                  }
                />
              </div>
            ))}

            <div>
              <label className={labelClass}>Task Type</label>
              <select
                aria-label={`Workload ${index + 1} task`}
                className={inputClass}
                value={workload.task}
                onChange={(e) =>
                  updateWorkload(workload.id, "task", e.target.value)
                }
              >
                <option value="chat">Chat</option>
                <option value="classification">
                  Classification / Extraction
                </option>
                <option value="summarization">Summarization</option>
                <option value="code">Code Generation</option>
                <option value="rag">RAG / Q&A</option>
                <option value="agentic">Agentic / Multi-step</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Quality Requirement
              </label>
              <select
                aria-label={`Workload ${index + 1} quality`}
                className={inputClass}
                value={workload.quality}
                onChange={(e) =>
                  updateWorkload(workload.id, "quality", e.target.value)
                }
              >
                <option value="frontier">
                  Must Stay Frontier
                </option>
                <option value="good-enough">
                  Good Enough Is Fine
                </option>
                <option value="cheapest">
                  Cheapest That Works
                </option>
              </select>
            </div>

          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addWorkload}
        className="w-full rounded-xl border border-dashed border-blue-500/50 p-4 font-semibold text-blue-400 hover:bg-blue-500/10"
      >
        + Add Another Workload
      </button>

<button
  type="button"
  onClick={validate}
  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 font-semibold text-white"
>
  Calculate Monthly Cost →
</button>

<button
  type="button"
  onClick={showComparison}
  className="w-full cursor-pointer rounded-xl
  bg-purple-600 p-4 font-semibold text-white
  transition hover:bg-purple-500"
>
  Compare AI Models →
</button>
<button
  type="button"
  onClick={runOptimization}
  className="w-full rounded-xl bg-green-600 p-4 font-semibold text-white hover:bg-green-500"
>
  Calculate Caching & Batch Savings →
</button>
{message && (
  <p role="status" className="mt-4 text-center text-blue-300">
    {message}
  </p>
)}
  {comparisonResult && (
  <div className="mt-8 grid gap-4 md:grid-cols-2">

    <div className="rounded-xl bg-[#111a2e] p-6">
      <h3 className="text-gray-400">
        Current Monthly Cost
      </h3>
      <p className="mt-2 text-3xl font-bold text-white">
        ${comparisonResult.currentCost.toFixed(2)}
      </p>
    </div>

    <div className="rounded-xl bg-[#111a2e] p-6">
      <h3 className="text-gray-400">
        Optimized Monthly Cost
      </h3>
      <p className="mt-2 text-sm text-blue-400">
  Recommended Model:
  <span className="ml-2 font-semibold text-white">
    {comparisonResult.alternativeModel}
  </span>
</p>

      <p className="mt-2 text-3xl font-bold text-green-400">
        ${comparisonResult.alternativeCost.toFixed(2)}
      </p>
    </div>

    <div className="rounded-xl bg-[#111a2e] p-6">
      <h3 className="text-gray-400">
        Monthly Savings
      </h3>
      <p className="mt-2 text-3xl font-bold text-blue-400">
        ${comparisonResult.monthlySavings.toFixed(2)}
      </p>
    </div>

    <div className="rounded-xl bg-[#111a2e] p-6">
      <h3 className="text-gray-400">
        Annual Savings
      </h3>
      <p className="mt-2 text-3xl font-bold text-purple-400">
        ${comparisonResult.annualSavings.toFixed(2)}
      </p>
    </div>

  </div>
)}

 {multipleResults.length > 1 && (
  <div className="mt-10 space-y-8">

    <h2 className="text-center text-3xl font-bold text-white">
      Your AI Cost Optimization Report
    </h2>

    <div className="grid gap-5 md:grid-cols-2">

      <div className="rounded-2xl bg-[#111a2e] p-6">
        <h3 className="text-gray-400">
          Current Monthly Cost
        </h3>

        <p className="mt-3 text-3xl font-bold text-white">
          ${totals.currentCost.toFixed(2)}
        </p>
      </div>

      <div className="rounded-2xl bg-[#111a2e] p-6">
        <h3 className="text-gray-400">
          Optimized Monthly Cost
        </h3>

        <p className="mt-3 text-3xl font-bold text-green-400">
          ${totals.optimizedCost.toFixed(2)}
        </p>
      </div>

      <div className="rounded-2xl bg-[#111a2e] p-6">
        <h3 className="text-gray-400">
          Monthly Savings
        </h3>

        <p className="mt-3 text-3xl font-bold text-blue-400">
          ${totals.monthlySavings.toFixed(2)}
        </p>
      </div>

      <div className="rounded-2xl bg-[#111a2e] p-6">
        <h3 className="text-gray-400">
          Annual Savings
        </h3>

        <p className="mt-3 text-3xl font-bold text-purple-400">
          ${totals.annualSavings.toFixed(2)}
        </p>
      </div>

    </div>

    <h3 className="text-2xl font-bold text-white">
      Workload Breakdown
    </h3>

    {multipleResults.map((result, index) => (

      <div
        key={workloads[index].id}
        className="rounded-2xl border border-white/10 bg-[#111a2e] p-6"
      >

        <h4 className="mb-4 text-xl font-semibold">
          Workload {index + 1}
        </h4>

        <div className="space-y-3 text-gray-300">

          <p>
            Current Model:
            <span className="ml-2 font-semibold text-white">
              {workloads[index].model}
            </span>
          </p>

          <p>
            Recommended Model:
            <span className="ml-2 font-semibold text-green-400">
              {result.alternativeModel}
            </span>
          </p>

          <p>
            Current Cost:
            <span className="ml-2 text-white">
              ${result.currentCost.toFixed(2)}
            </span>
          </p>

          <p>
            Optimized Cost:
            <span className="ml-2 text-green-400">
              ${result.alternativeCost.toFixed(2)}
            </span>
          </p>

          <p>
            Monthly Savings:
            <span className="ml-2 font-bold text-blue-400">
              ${result.monthlySavings.toFixed(2)}
            </span>
          </p>

        </div>

      </div>

    ))}

  </div>
)}

{optimizationResults.length > 0 && (
  <div className="mt-8 space-y-5">

    <h2 className="text-2xl font-bold text-white">
      Caching & Batch Optimization
    </h2>

    {optimizationResults.map((result, index) => (
      <div
        key={workloads[index].id}
        className="rounded-2xl bg-[#111a2e] p-6"
      >
        <h3 className="mb-4 text-xl font-bold">
          Workload {index + 1}
        </h3>

        <div className="space-y-3 text-gray-300">

          <p>
            Current Cost:
            ${result.currentCost.toFixed(2)}
          </p>

          <p>
            Caching Savings:
            ${result.cachingSavings.toFixed(2)}
          </p>

          <p>
            Batch Savings:
            ${result.batchSavings.toFixed(2)}
          </p>

          <p className="text-green-400">
            Optimized Cost:
            ${result.optimizedCost.toFixed(2)}
          </p>

          <p className="font-bold text-blue-400">
            Monthly Savings:
            ${result.monthlySavings.toFixed(2)}
          </p>

          <p className="font-bold text-purple-400">
            Annual Savings:
            ${result.annualSavings.toFixed(2)}
          </p>

        </div>
      </div>
    ))}
  </div>
)}

{routingResults.length > 0 && (
  <div className="mt-10 space-y-5">

    <h2 className="text-2xl font-bold text-white">
      Smart Routing Analysis
    </h2>

    <p className="text-sm text-gray-400">
      Illustrative scenario using an assumed
      30% share of easy requests.
      Routing savings are separate from other
      optimization estimates.
    </p>

    {routingResults.map((result, index) => (
      <div
        key={workloads[index].id}
        className="rounded-2xl border border-white/10 bg-[#111a2e] p-6"
      >
        <h3 className="mb-4 text-xl font-bold">
          Workload {index + 1}
        </h3>

        <div className="space-y-3 text-gray-300">

          <p>
            Current Model: {result.currentModel}
          </p>

          <p>
            Cheaper Candidate: {result.cheaperModel}
          </p>

          <p>
            Traffic Routed: {result.routedPercent}%
          </p>

          <p>
            Current Cost:
            ${result.currentCost.toFixed(2)}
          </p>

          <p className="text-green-400">
            Routing Scenario Cost:
            ${result.routedCost.toFixed(2)}
          </p>

          <p className="font-bold text-blue-400">
            Monthly Routing Savings:
            ${result.routingSavings.toFixed(2)}
          </p>

          <p className="font-bold text-purple-400">
            Annual Routing Savings:
            ${result.annualRoutingSavings.toFixed(2)}
          </p>

        </div>
      </div>
    ))}
  </div>
)}


<div className="mt-10 rounded-2xl border border-blue-500/30 bg-[#111a2e] p-6">

  <h2 className="text-2xl font-bold text-white">
    Save Your Workload Report
  </h2>

  <p className="mt-2 text-gray-400">
    Save your AI workload details for future reference.
  </p>

  <label
    htmlFor="report-email"
    className="mt-5 block text-sm text-gray-300"
  >
    Email Address
  </label>

  <input
    id="report-email"
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="Enter your email"
    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d1c] p-4 text-white"
  />

  <label className="mt-4 flex items-start gap-3 text-sm text-gray-300">
    <input
      type="checkbox"
      checked={emailConsent}
      onChange={(e) => setEmailConsent(e.target.checked)}
      className="mt-1"
    />

    <span>
      I agree to store my email address and workload
      details for this report.
    </span>
  </label>

  <button
    type="button"
    onClick={saveReport}
    disabled={savingReport}
    className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 font-semibold text-white disabled:opacity-50"
  >
    {savingReport
      ? "Saving Report..."
      : "Save My Report →"}
  </button>

  {saveMessage && (
    <p role="status" className="mt-4 text-center text-blue-300">
      {saveMessage}
      {reportLink && (
  <div className="mt-5 space-y-3">
    <p className="text-green-400">
      Your report is ready!
    </p>

    <a
      href={reportLink}
      target="_blank"
      rel="noopener noreferrer"
      className="block text-blue-400 underline break-all"
    >
      View Saved Report
    </a>

    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(reportLink);
          setSaveMessage("Report link copied!");
        } catch {
          setSaveMessage(
            "Copy failed. Please copy the link manually."
          );
        }
      }}
      className="rounded-xl bg-blue-600 px-5 py-3 text-white"
    >
      Copy Report Link
    </button>
  </div>
)}
    </p>
    
  )}

</div>
    </section>
  );
}
import WorkloadForm from "./components/workloadFrom";
import "./App.css";

function App() {
  return (
    <div className="min-h-screen bg-[#080d1c] text-white">

      {/* Navbar */}
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-2 text-xl font-bold">
              T
            </div>

            <span className="text-2xl font-bold">
              Token<span className="text-blue-400">Wise</span>
            </span>
          </div>

          <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#calculator" className="hover:text-white">
              Calculator
            </a>
            <a href="#about" className="hover:text-white">
              About
            </a>
          </div>

          <a
            href="#calculator"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            Get Started →
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 md:py-32">

        <div className="absolute left-1/2 top-10 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">

          <div className="mb-8 inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-sm text-blue-300">
            ✨ Smarter AI Spending Starts Here
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-7xl">
            Stop Overpaying
            <br />
            for Your
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {" "}AI APIs.
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-slate-400">
            Understand your AI costs, compare different models,
            and discover smarter ways to reduce your monthly
            API spending.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">

            <a
              href="#calculator"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 font-semibold shadow-lg shadow-blue-600/20 transition hover:scale-105"
            >
              Calculate My Savings →
            </a>

            <a
              href="#features"
              className="rounded-xl border border-white/20 px-8 py-4 font-semibold transition hover:bg-white/10"
            >
              Explore Features
            </a>

          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold md:text-4xl">
              Everything You Need to Optimize AI Costs
            </h2>

            <p className="mt-4 text-gray-400">
              Make better decisions about your AI infrastructure.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {[
              {
                icon: "📊",
                title: "Cost Analysis",
                description:
                  "Understand how much your AI workloads cost every month.",
              },
              {
                icon: "⚡",
                title: "Smart Recommendations",
                description:
                  "Discover alternative AI models that may reduce your spending.",
              },
              {
                icon: "💰",
                title: "Savings Insights",
                description:
                  "Compare potential monthly and yearly savings.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-8 transition hover:border-blue-500/50 hover:bg-white/10"
              >
                <div className="mb-5 text-4xl">
                  {feature.icon}
                </div>

                <h3 className="mb-3 text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="leading-7 text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* Calculator Preview */}
      <section id="calculator" className="px-6 py-20">
  <div className="mx-auto max-w-5xl">
    <WorkloadForm />
  </div>
</section>

      {/* Footer */}
      <footer id="about" className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        TokenWise • Built to make AI spending easier to understand
      </footer>

    </div>
  );
}

export default App;
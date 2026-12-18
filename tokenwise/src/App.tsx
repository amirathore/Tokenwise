function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <nav className="flex items-center justify-between p-6">
        <h1 className="text-2xl font-bold text-blue-400">
          TokenWise
        </h1>

        <a href="#calculator" className="text-sm">
          Cost Calculator
        </a>
      </nav>

      <main className="mx-auto max-w-4xl px-6 py-24 text-center">

        <h2 className="text-4xl font-bold md:text-6xl">
          Stop Overpaying for AI APIs
        </h2>

        <p className="mt-6 text-lg text-gray-400">
          Find out how much you're spending on AI models
          and discover ways to reduce your costs.
        </p>

        <a
          href="#calculator"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-8 py-4 font-semibold"
        >
          Calculate My Savings
        </a>

        <section id="calculator" className="mt-24">
          <h3 className="text-2xl font-semibold">
            AI Cost Calculator
          </h3>

          <p className="mt-4 text-gray-400">
            Enter your AI workload details to get started.
          </p>

        </section>

      </main>
    </div>
  )
}

export default App
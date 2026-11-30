import Link from "next/link";

// Placeholder landing page for the website side, written from meldia-flow-v1.md.
// Replace with real marketing content.
const STEPS = [
  {
    title: "Build your blocks",
    body: "Add your income, bills, spending and savings as blocks. Manual entry, no bank linking.",
  },
  {
    title: "Connect them",
    body: "Drag connections between blocks to show where your money actually goes today.",
  },
  {
    title: "Run your flow",
    body: "See your current structure, spot problems and leaks, and get light suggestions to improve it.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          See where your money actually goes.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
          Turn &ldquo;I just put money here&rdquo; into a clear flowchart of your cash flow, and
          find the leaks you didn&rsquo;t know you had.
        </p>
        <Link
          href="/app"
          className="mt-10 rounded-full bg-zinc-900 px-6 py-3 font-medium text-white transition-colors hover:bg-zinc-700"
        >
          Map your flow, free
        </Link>
        <p className="mt-3 text-sm text-zinc-500">Your first complete run is free.</p>
      </section>

      <section className="border-t border-zinc-200 bg-zinc-50">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:grid-cols-3 sm:px-6">
          {STEPS.map((step, i) => (
            <div key={step.title}>
              <p className="text-sm font-medium text-zinc-500">{i + 1}</p>
              <h2 className="mt-2 text-lg font-semibold">{step.title}</h2>
              <p className="mt-2 leading-7 text-zinc-600">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

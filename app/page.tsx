import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-qm-mist">
      <section className="border-b border-qm-line bg-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-qm-accent">IOT591U Sprint Week</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight text-qm-ink">Project Cost Calculator</h1>
          <p className="mt-4 max-w-3xl text-lg leading-7 text-slate-600">
            A guided tool that turns a plain-English project scenario into a cost estimate using Function Point
            Analysis, COCOMO, contingency and a three-point PERT range.
          </p>
          <div className="mt-8">
            <Link href="/estimate" className="btn-primary px-5 py-3">
              Start estimate
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-8 md:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-semibold text-qm-ink">1. Describe the project</h2>
          <p className="mt-2 text-sm text-slate-600">
            Start with the system, users, data, features and integrations in normal language.
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-qm-ink">2. Size the scope</h2>
          <p className="mt-2 text-sm text-slate-600">
            Generate a first-draft FPA breakdown or enter the FPA components yourself.
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-qm-ink">3. Review the cost</h2>
          <p className="mt-2 text-sm text-slate-600">
            The app shows size, effort, schedule, base cost, contingency and uncertainty.
          </p>
        </div>
      </section>
    </main>
  );
}

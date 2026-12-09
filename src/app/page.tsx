import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { CLIENT_TYPES, SERVICES, STEPS } from "@/lib/data";

function HeroPlan() {
  // Survey-plan illustration: contours, boundary, control points.
  return (
    <svg viewBox="0 0 420 320" className="h-auto w-full" role="img" aria-label="Survey plan with contours, site boundary and four control points">
      <rect width="420" height="320" rx="14" fill="#0F2E40" />
      <g stroke="#FFFFFF" strokeOpacity="0.06">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`v${i}`} x1={i * 35} y1="0" x2={i * 35} y2="320" />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 35} x2="420" y2={i * 35} />
        ))}
      </g>
      <g fill="none" stroke="#CFE0EA" strokeOpacity="0.45" strokeWidth="1.4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M-10 ${70 + i * 38} C 90 ${40 + i * 38}, 180 ${110 + i * 34}, 280 ${70 + i * 36} S 400 ${60 + i * 38}, 440 ${80 + i * 36}`} />
        ))}
      </g>
      <polygon points="80,70 330,58 352,250 96,268" fill="#D9AE4E" fillOpacity="0.08" stroke="#D9AE4E" strokeWidth="2.5" strokeDasharray="8 5" />
      {[
        [80, 70, "CP-01"],
        [330, 58, "CP-02"],
        [352, 250, "CP-03"],
        [96, 268, "CP-04"],
      ].map(([x, y, l]) => (
        <g key={l as string}>
          <circle cx={x as number} cy={y as number} r="7" fill="#0F2E40" stroke="#D9AE4E" strokeWidth="2.5" />
          <path d={`M${x} ${(y as number) - 12}v24M${(x as number) - 12} ${y}h24`} stroke="#D9AE4E" strokeWidth="1.2" />
          <text x={(x as number) + 12} y={(y as number) - 10} fill="#FFFFFF" fontSize="12" fontFamily="ui-monospace, monospace">
            {l}
          </text>
        </g>
      ))}
      <text x="16" y="304" fill="#CFE0EA" fontSize="11" fontFamily="ui-monospace, monospace">
        Datum WGS84 · UTM 44N · Contour interval [x] m
      </text>
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-teal text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[1.1fr_1fr] md:py-20">
            <div className="flex flex-col gap-6">
              <p className="font-mono text-xs tracking-[0.18em] text-gold">LAND · TOPO · CADASTRAL · GIS · ERT · DGPS · UAV · PIPELINE</p>
              <h1 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">Survey data you can build on.</h1>
              <p className="max-w-xl text-lg text-mist">
                Request a survey anywhere in Andhra Pradesh, get an indicative quote in minutes, follow your field team&apos;s progress
                and download the deliverables, all in one place.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/quote" className="rounded-lg bg-gold px-5 py-3 font-semibold text-navy hover:bg-[#e6c36a]">
                  Get an instant quote
                </Link>
                <Link href="/projects" className="rounded-lg border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">
                  Track my project
                </Link>
              </div>
            </div>
            <HeroPlan />
          </div>
        </section>

        {/* Services */}
        <section id="services" className="mx-auto max-w-6xl scroll-mt-4 px-5 py-16">
          <h2 className="font-display text-3xl font-bold text-navy">Survey services</h2>
          <p className="mt-2 text-muted">Choose a service to start an enquiry.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <Link
                key={s.id}
                href={`/quote?service=${s.id}`}
                className="group flex flex-col gap-2 rounded-xl border border-line bg-white p-5 hover:border-teal hover:shadow-md"
              >
                <span className="font-mono text-xs font-semibold text-gold-ink">{s.code}</span>
                <span className="font-display text-lg font-bold text-navy group-hover:text-teal">{s.name}</span>
                <span className="text-sm text-muted">{s.desc}</span>
                <span className="mt-auto pt-2 text-sm font-semibold text-teal">Enquire →</span>
              </Link>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="font-display text-3xl font-bold text-navy">How it works</h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((st) => (
                <li key={st.n} className="flex flex-col gap-2 border-t-2 border-gold pt-4">
                  <span className="font-mono text-sm font-semibold text-gold-ink">{st.n}</span>
                  <span className="font-display text-xl font-bold text-navy">{st.t}</span>
                  <span className="text-sm text-muted">{st.d}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Clients */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-3xl font-bold text-navy">Who we work with</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENT_TYPES.map((c) => (
              <div key={c.t} className="rounded-xl bg-navy p-5 text-white">
                <p className="font-display font-bold text-gold">{c.t}</p>
                <p className="mt-2 text-sm text-mist">{c.d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

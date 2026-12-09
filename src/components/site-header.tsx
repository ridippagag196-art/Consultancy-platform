import Link from "next/link";
import { Lockup } from "./brand";
import { CONTACT } from "@/lib/data";

const NAV = [
  { href: "/#services", label: "Services" },
  { href: "/quote", label: "Get a quote" },
  { href: "/projects", label: "My projects" },
];

export function SiteHeader() {
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="no-underline" aria-label="RAiOSH Engineering & Consultancy, home">
          <Lockup onDark />
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-sm font-medium">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-2.5 text-mist hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
          <Link href="/admin" className="ml-1 rounded-md border border-gold/60 px-3 py-2 text-gold hover:bg-gold hover:text-navy">
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-navy text-mist">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm">
        <span>© RAiOSH Engineering &amp; Consultancy</span>
        <span>
          {CONTACT.phone} · {CONTACT.email} · {CONTACT.address}
        </span>
      </div>
    </footer>
  );
}

/** Header for the signed-in client portal (tracking + deliverables). */
export function PortalHeader({ active }: { active: "projects" | "deliverables" }) {
  const items = [
    { id: "projects", href: "/projects", label: "My projects" },
    { id: "deliverables", href: "/projects/deliverables", label: "Deliverables" },
    { id: "new", href: "/quote", label: "New enquiry" },
    { id: "invoices", href: "/projects#invoices", label: "Invoices" },
    { id: "support", href: `tel:${CONTACT.phone}`, label: "Support" },
  ];
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
        <Link href="/" aria-label="RAiOSH home">
          <Lockup onDark sub="Client portal" />
        </Link>
        <nav aria-label="Portal" className="flex flex-wrap gap-1 text-sm font-medium">
          {items.map((i) => (
            <Link
              key={i.id}
              href={i.href}
              aria-current={i.id === active ? "page" : undefined}
              className={`rounded-md px-3 py-2.5 ${
                i.id === active ? "bg-white/10 text-gold" : "text-mist hover:bg-white/10 hover:text-white"
              }`}
            >
              {i.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

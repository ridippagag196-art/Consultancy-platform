import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { QuoteForm } from "./quote-form";

export const metadata = { title: "Request a survey · RAiOSH Engineering & Consultancy" };

export default function QuotePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <h1 className="font-display text-3xl font-extrabold text-navy">Request a survey</h1>
        <p className="mt-2 text-muted">Tell us what you need. You&apos;ll see an indicative quote as you fill this in.</p>
        <Suspense fallback={<p className="mt-8 text-muted">Loading form…</p>}>
          <QuoteForm />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

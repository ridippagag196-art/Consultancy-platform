import Link from "next/link";
import { PortalHeader } from "@/components/site-header";
import { FindForm } from "./find-form";

export const metadata = { title: "My projects · RAiOSH" };

export default function ProjectsPage() {
  return (
    <>
      <PortalHeader active="projects" />
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-12">
        <h1 className="font-display text-3xl font-extrabold text-navy">Track my project</h1>
        <p className="mt-2 text-muted">
          Enter the reference from your enquiry and the phone number you gave us. Or open the private tracking link we sent you.
        </p>
        <FindForm />
        <p className="mt-6 text-sm text-muted">
          No project yet? <Link href="/quote">Get a quote</Link>.
        </p>
      </main>
    </>
  );
}

export function NoDatabase() {
  return (
    <p className="m-8 rounded-xl border border-gold bg-gold-50 p-6 text-gold-ink">
      The database isn&apos;t connected to this deployment yet. Connect the Neon database to this project in Vercel → Storage, then
      redeploy.
    </p>
  );
}

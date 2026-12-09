"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
      className="min-h-10 rounded-md bg-teal px-4 text-sm font-semibold text-white"
    >
      {done ? "Copied" : "Copy link"}
    </button>
  );
}

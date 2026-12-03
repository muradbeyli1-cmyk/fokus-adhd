"use client";

import { useState } from "react";

export function CopyLink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const url = `${window.location.origin}${path}`;
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          window.prompt("Linki kopyalayın:", url);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
    >
      {copied ? "✓ Kopyalandı" : "🔗 Linki kopyala"}
    </button>
  );
}

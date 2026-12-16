"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { reindexChanged } from "./actions";

type Status = "idle" | "working" | "done" | "failed";

const LABELS: Record<Status, string> = {
  idle: "Reindex search",
  working: "Reindexing…",
  done: "Reindex search",
  failed: "Try again",
};

// Indexes every item whose source changed since it was last indexed. The result is
// announced beside the button rather than by relabeling it.
export default function ReindexButton() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");

  return (
    <span className="flex items-baseline">
      <span className="admin-note is-beside" role="status">
        {status === "done" && "Search is up to date."}
      </span>
      {status === "failed" && (
        <span className="admin-note is-beside is-error" role="alert">
          Reindexing failed.
        </span>
      )}
      <button
        type="button"
        className="admin-button"
        disabled={status === "working"}
        onClick={async () => {
          setStatus("working");
          try {
            await reindexChanged();
            setStatus("done");
            router.refresh();
          } catch {
            setStatus("failed");
          }
        }}
      >
        {LABELS[status]}
      </button>
    </span>
  );
}

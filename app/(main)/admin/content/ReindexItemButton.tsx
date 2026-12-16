"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PageType } from "../../../../lib/data/Indexable";
import { reindexItem } from "./actions";

type Status = "idle" | "working" | "done" | "failed";

const LABELS: Record<Status, string> = {
  idle: "Reindex",
  working: "Reindexing…",
  done: "Reindexed",
  failed: "Failed, retry",
};

// A row action that re-reads one item from its source (Notion or the posts
// folder), so a fix shows up without opening the item's debug page.
export default function ReindexItemButton({
  pageType,
  slug,
  title,
}: {
  pageType: PageType;
  slug: string;
  title: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");

  // "Reindexed" is a confirmation, not a state: it fades back to the action.
  useEffect(() => {
    if (status !== "done") return;
    const timer = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <button
      type="button"
      className={`admin-text-button${
        status === "done"
          ? " is-quiet"
          : status === "failed"
            ? " is-danger"
            : ""
      }`}
      disabled={status === "working"}
      aria-label={status === "idle" ? `Reindex ${title}` : undefined}
      aria-live="polite"
      onClick={async () => {
        setStatus("working");
        try {
          await reindexItem(pageType, slug);
          setStatus("done");
          router.refresh();
        } catch {
          setStatus("failed");
        }
      }}
    >
      {LABELS[status]}
    </button>
  );
}

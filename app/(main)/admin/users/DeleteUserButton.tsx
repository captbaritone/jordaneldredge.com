"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteUser } from "./actions";

// "Delete" asks for confirmation in place, in the same table cell, rather
// than in a modal.
export default function DeleteUserButton({
  userId,
  username,
}: {
  userId: number;
  username: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  // Focus the safe choice when the confirmation appears.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  if (!confirming) {
    return (
      <button
        type="button"
        className="admin-text-button is-danger"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${username}`}
      >
        Delete
      </button>
    );
  }

  return (
    <span
      className="inline-flex flex-wrap items-baseline justify-end gap-x-4"
      onKeyDown={(e) => {
        if (e.key === "Escape") setConfirming(false);
      }}
    >
      <span className="admin-note">
        {error ?? `Delete ${username}? This can't be undone.`}
      </span>
      <button
        type="button"
        className="admin-text-button is-danger"
        disabled={isPending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              await deleteUser(userId);
              router.refresh();
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Account not deleted.",
              );
            }
          });
        }}
      >
        {isPending ? "Deleting…" : "Delete account"}
      </button>
      <button
        ref={cancelRef}
        type="button"
        className="admin-text-button is-quiet"
        disabled={isPending}
        onClick={() => {
          setConfirming(false);
          setError(null);
        }}
      >
        Cancel
      </button>
    </span>
  );
}

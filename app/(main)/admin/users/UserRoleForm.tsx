"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateUserRole } from "./actions";
import { UserRole } from "../../../../lib/roles";

// A role menu that saves as soon as it changes.
export default function UserRoleForm({
  userId,
  username,
  currentRole,
  roles,
  disabled = false,
}: {
  userId: number;
  username: string;
  currentRole: UserRole;
  roles: UserRole[];
  disabled?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <select
        className="admin-select"
        aria-label={`Role for ${username}`}
        defaultValue={currentRole}
        disabled={disabled || isPending}
        onChange={(e) => {
          const role = e.target.value as UserRole;
          setError(null);
          startTransition(async () => {
            try {
              await updateUserRole(userId, role);
              router.refresh();
            } catch {
              e.target.value = currentRole;
              setError("Role not changed.");
            }
          });
        }}
      >
        {roles.map((role) => (
          <option key={role} value={role}>
            {role[0].toUpperCase() + role.slice(1)}
          </option>
        ))}
      </select>
      {isPending && <span className="admin-note">Saving…</span>}
      {error && (
        <span className="admin-note is-error" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}

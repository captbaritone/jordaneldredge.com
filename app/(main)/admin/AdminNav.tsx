"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS = [
  { href: "/admin/content", label: "Content" },
  { href: "/admin/pastes", label: "Pastes" },
  { href: "/admin/users", label: "Users" },
];

// Section tabs under the Admin title. Styles: .admin-tabs in admin.css.
export default function AdminNav() {
  const pathname = usePathname()?.replace(/\/$/, "") ?? "";

  return (
    <nav className="admin-tabs" aria-label="Admin sections">
      {SECTIONS.map(({ href, label }) => {
        const current = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

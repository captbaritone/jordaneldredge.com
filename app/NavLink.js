"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function NavLink({ href, children }) {
  const pathname = usePathname();

  let active = false;
  if (href === "/") {
    active = pathname === "/";
  } else {
    active = pathname.startsWith(href);
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "text-ink underline decoration-rule underline-offset-2"
          : "transition-colors hover:text-ink"
      }
    >
      {children}
    </Link>
  );
}

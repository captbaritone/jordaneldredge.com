"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// The thin accent bar across the top of the page. While a navigation is in
// flight, a soft glint sweeps along it (see .nav-bar in styles/globals.css).
//
// The app router doesn't expose navigation events, so this infers them: a
// navigation starts on a plain left click of a same-site link to another
// page, or on back/forward. We remember the page it started from, and it's
// in flight for as long as that page is still the one rendered. A timeout
// stops the glint in case a navigation never lands.
const GIVE_UP_MS = 10_000;

export default function NavigationBar() {
  const pathname = usePathname();
  const [leavingPath, setLeavingPath] = useState<string | null>(null);
  const loading = leavingPath === pathname;

  // The pathname React last rendered. On back/forward the URL has already
  // changed by the time popstate fires, so it can't be read from location.
  const renderedPath = useRef(pathname);
  useEffect(() => {
    renderedPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let giveUp: ReturnType<typeof setTimeout> | undefined;

    function start() {
      clearTimeout(giveUp);
      setLeavingPath(renderedPath.current);
      giveUp = setTimeout(() => setLeavingPath(null), GIVE_UP_MS);
    }

    // Capture phase: Next's <Link> calls preventDefault() before a bubbling
    // listener would see the click.
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = (e.target as Element | null)?.closest?.("a");
      if (link == null || link.hasAttribute("download")) {
        return;
      }
      if (link.target && link.target !== "_self") {
        return;
      }
      const url = new URL(link.href, window.location.href);
      // Other sites, and links within this page (hash or query only), don't
      // change the pathname, so they'd never end the glint.
      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname
      ) {
        return;
      }
      start();
    }

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", start);
      clearTimeout(giveUp);
    };
  }, []);

  return (
    <div
      className="nav-bar"
      data-loading={loading ? "" : undefined}
      aria-hidden="true"
    />
  );
}

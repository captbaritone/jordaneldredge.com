import Link from "next/link";
import NavLink from "../NavLink";
import { getSession } from "../../lib/session";
import LogoutButton from "../LogoutButton";
import LoginButton from "../LoginButton";
import SearchIcon from "./SearchIcon";
import NavigationBar from "./NavigationBar";
import { ALL } from "../config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://jordaneldredge.com"),
  title: {
    template: "%s / Jordan Eldredge",
    default: "Jordan Eldredge",
  },
};

export default async function Layout({ children }) {
  const session = await getSession();
  return (
    <div className="site-shell">
      <NavigationBar />
      <header className="flex flex-col items-center sm:flex-row sm:items-baseline sm:justify-between gap-3 sm:gap-1 pb-2">
        <h1 className="text-site-name font-semibold tracking-[-0.01em]">
          <Link href="/">Jordan Eldredge</Link>
        </h1>
        <nav>
          <ul className="flex flex-wrap justify-center sm:justify-end items-center gap-x-4 gap-y-1 text-body leading-none text-muted">
            <li>
              <NavLink href="/">About</NavLink>
            </li>
            {ALL ? (
              <li>
                <NavLink href="/posts/">Posts</NavLink>
              </li>
            ) : (
              <>
                <li>
                  <NavLink href="/blog/">Blog</NavLink>
                </li>
                <li>
                  <NavLink href="/notes/">Notes</NavLink>
                </li>
              </>
            )}
            <li>
              <NavLink href="/projects/">Projects</NavLink>
            </li>
            <li>
              <NavLink href="/contact/">Contact</NavLink>
            </li>
            <li className="flex items-center">
              <SearchIcon />
            </li>
          </ul>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer mt-12 pt-2 border-t border-rule text-small text-muted text-center">
        <Link rel="me" href="https://bsky.app/profile/capt.dev">
          Bluesky
        </Link>
        {" • "}
        <Link rel="me" href="https://threads.net/@captbaritone">
          Threads
        </Link>
        {" • "}
        <Link href="/feed/rss.xml">RSS</Link>
        {" • "}
        <Link href={{ pathname: "/notes/tts-podcast/" }}>Podcast</Link>
        {" • "}
        {session.userId ? <LogoutButton /> : <LoginButton />}
        {session.userId && (
          <>
            <br />
            <Link href="/admin/">Admin Dashboard</Link>
          </>
        )}
      </footer>
    </div>
  );
}

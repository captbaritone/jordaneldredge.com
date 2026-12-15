import "../styles/globals.css";
import "../styles/shiki-twoslash.css";

import { GoogleAnalytics } from "@next/third-parties/google";
import { Inter, Inconsolata, Source_Serif_4 } from "next/font/google";

// import Script from "next/script";
import AudioPlayer from "./AudioPlayer";
import AudioContextProvider from "./AudioContext";
import { Metadata, Viewport } from "next";

// No weight list, so we get the variable font: every weight in one file. The
// optical size axis tightens large headings and opens up small text. Most
// pages are set in the serif now and Inter only appears in tables and the
// standalone pages, so don't preload it everywhere; it loads where it's used.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-inter",
  preload: false,
});

const inconsolata = Inconsolata({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inconsolata",
});

// The site's main face, for text and titles alike. The optical size axis
// gives a display cut at title sizes.
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
});

const fontVariables = [
  inter.variable,
  inconsolata.variable,
  sourceSerif.variable,
].join(" ");

export function generateMetadata(): Metadata {
  const title = {
    template: "%s / Jordan Eldredge",
    default: "Jordan Eldredge",
  };
  const images = [
    {
      url: "https://jordaneldredge.com/images/avatar.jpg",
      width: 612,
      height: 612,
      alt: "Jordan Eldredge",
    },
  ];
  return {
    metadataBase: new URL("https://jordaneldredge.com"),
    title,
    description:
      "The personal website of Jordan Eldredge, a software engineer and musician.",
    openGraph: { siteName: "Jordan Eldredge", title, images },
    twitter: {
      creator: "@captbaritone",
      card: "summary_large_image",
      title,
      images,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function Layout({ children }) {
  return (
    <html className={fontVariables}>
      <body>
        <AudioContextProvider>
          {children}
          <AudioPlayer />
        </AudioContextProvider>
      </body>
      <GoogleAnalytics gaId="UA-96948-15" />
    </html>
  );
}

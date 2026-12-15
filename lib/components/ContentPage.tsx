import Markdown from "./Markdown";
import * as Data from "../data";
import RelatedContent from "./RelatedContent";
import GitHubComments from "./GitHubComments";
import DateString from "./DateString";
import PlayButton from "./PlayButton";
import DraftBadge from "./DraftBadge";
import Link from "next/link";
import {
  ContentDateViewTransition,
  ContentTileViewTransition,
} from "./ViewTransitions";
import { VC } from "../VC";
import { Metadata } from "next";
import { Node } from "unist";
import { EXIT, visit } from "unist-util-visit";

type ContentPageProps = {
  item: Data.Content;
  issueId?: string;
  vc: VC;
};

export function contentMetadata(content: Data.Content): Metadata {
  const summaryImage = content.summaryImage();
  const canonicalUrl = content.canonicalUrl() || content.url().fullyQualified();
  return {
    title: content.title(),
    description: content.summary() || content.title(),
    twitter: {
      title: content.title(),
      images: summaryImage ? [{ url: summaryImage }] : [],
      description: content.summary() || content.title(),
    },
    openGraph: {
      url: content.url().fullyQualified(),
      title: content.title(),
      images: summaryImage ? [{ url: summaryImage }] : [],
      type: "article",
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function ContentPage({
  item,
  issueId,
  vc,
}: ContentPageProps) {
  const content = item.content();
  const audio = item.ttsAudio();
  const ast = await content.ast();
  markSummaryImage(ast, item.summaryImage());
  return (
    <div>
      <article>
        <div
          className={
            item.pageType() === "note" ? "markdown is-note" : "markdown"
          }
        >
          <ContentTileViewTransition id={item.id()}>
            <h1>{item.title()}</h1>
          </ContentTileViewTransition>
          <div className="post-meta flex flex-row items-center">
            <ContentDateViewTransition id={item.id()}>
              <span>
                <DateString date={item.dateObj()} />
              </span>
            </ContentDateViewTransition>
            {item.isDraft() && <DraftBadge />}
            {audio && (
              <>
                <span className="px-2">{"|"}</span>
                <PlayButton
                  audioUrl={audio.vanityUrl().path()}
                  title="Play an AI generated audio reading of this content."
                />
              </>
            )}
            {vc.canViewContentDebug() && (
              <>
                <span className="px-2">{"|"}</span>
                <Link href={{ pathname: item.debugUrl().path() }}>Debug</Link>
              </>
            )}
          </div>
          <Markdown ast={ast} />
        </div>
      </article>
      {issueId && <GitHubComments issue={issueId} />}
      <RelatedContent item={item} />
    </div>
  );
}

// The list thumbnail morphs into the article image with the same URL. Mark it
// so Markdown can render it with the thumbnail behind it while it loads.
function markSummaryImage(ast: Node, summaryImage: string | undefined) {
  if (summaryImage == null) {
    return;
  }
  visit(
    ast,
    "image",
    (node: Node & { url?: string; isSummaryImage?: boolean }) => {
      if (node.url === summaryImage) {
        node.isSummaryImage = true;
        return EXIT;
      }
    },
  );
}

// Not a server action ("use server"): reindex has no permission check of
// its own, so it must only be reachable through callers that check, such as
// the admin's actions in app/(main)/admin/content/actions.ts.
import { updateRank } from "./Ranking";
import { db, sql, prepare } from "../db";

import { NoteProvider } from "./providers/Note";
import { PostProvider } from "./providers/Post";
import { Markdown } from "./Markdown";
import { AudioFile } from "./AudioFile";
import { YoutubeVideo } from "./YoutubeVideo";
import { Tweet } from "./Tweet";
import { visit } from "unist-util-visit";
import { Node } from "unist";
import imageSize from "image-size";
import { join } from "node:path";
import * as fs from "node:fs";

export type IndexableStub = {
  pageType: PageType;
  slug: string;
  lastModified: number;
  id: string;
};
const publicDirectory = join(process.cwd(), "./public");

/**
 * Models a source of content where the list of content can be enumerated
 * relatively quickly, and then each piece of content can be resolved into a
 * full Indexable object if the content has changed since it was last indexed.
 */
export interface IndexableProvider {
  /**
   * Enumerate all the content that this provider can provide.
   */
  enumerate(): Promise<IndexableStub[]>;
  /**
   * Resolve a specific piece of content into a full Indexable object. Generally
   * this will involve reading the content from disk or an external API, and
   * thus can/should be avoided if the content has not changed.
   */
  resolve(stub: IndexableStub): Promise<IndexableConcrete>;
}

export type PageType = "post" | "page" | "note";

export type IndexableConcrete = {
  pageType: PageType;
  content: string;
  title: string;
  summary?: string;
  tags: string[];
  slug: string;
  date: string;
  summaryImage?: string;
  feedId: string;
  lastModified: number;
  metadata: Object;
};

export async function reindex({
  force = false,
  filter = null,
  only,
}: {
  force?: boolean;
  filter: string | null;
  // Index exactly this item. `filter` matches any slug containing it.
  only?: { pageType: PageType; slug: string };
}) {
  console.log("REINDEX", { force });
  const providers = [new NoteProvider(), new PostProvider()];
  const stubIDs = new Set<string>();
  for (const provider of providers) {
    for (const stub of await provider.enumerate()) {
      stubIDs.add(getStubId(stub.pageType, stub.slug));
      if (filter && !stub.slug.includes(filter)) {
        continue;
      }
      if (
        only &&
        (stub.pageType !== only.pageType || stub.slug !== only.slug)
      ) {
        continue;
      }
      const row = GET_LAST_UPDATED_PAGE_AND_SLUG.get(stub);
      if (!force && row != null && row.last_updated >= stub.lastModified) {
        console.log("Skipping indexing", stub.slug);
        continue;
      }
      console.log("INDEXING", stub.slug);
      const indexable = await provider.resolve(stub);

      const markdown = Markdown.fromString(indexable.content, null);
      const extracted = extract(markdown.cloneAst());

      const indexTransaction = db.transaction(() => {
        prepare<{
          pageType: string;
          title: string;
          summary: string;
          tags: string;
          content: string;
          slug: string;
          date: string;
          summaryImagePath: string | undefined;
          feedId: string;
          lastUpdated: number;
          metadata: string;
        }>(sql`
          INSERT INTO
            content (
              page_type,
              title,
              summary,
              tags,
              content,
              slug,
              DATE,
              summary_image_path,
              feed_id,
              last_updated,
              metadata
            )
          VALUES
            (
              :pageType,
              :title,
              :summary,
              :tags,
              :content,
              :slug,
              :date,
              :summaryImagePath,
              :feedId,
              :lastUpdated,
              :metadata
            )
          ON CONFLICT (page_type, slug) DO UPDATE
          SET
            title = :title,
            summary = :summary,
            tags = :tags,
            content = :content,
            DATE = :date,
            summary_image_path = :summaryImagePath,
            feed_id = :feedId,
            last_updated = :lastUpdated,
            metadata = :metadata
        `).run({
          pageType: indexable.pageType,
          title: indexable.title,
          summary: indexable.summary || "",
          tags: indexable.tags.join(" "),
          content: indexable.content,
          slug: indexable.slug,
          date: indexable.date,
          summaryImagePath: indexable.summaryImage,
          feedId: indexable.feedId,
          lastUpdated: Date.now(),
          metadata: JSON.stringify(stripStructuredMetadata(indexable.metadata)),
        });

        const contentId = GET_CONTENT_ID.get({
          pageType: indexable.pageType,
          slug: indexable.slug,
        })?.id;
        if (!contentId) {
          throw new Error(`Failed to get content ID for ${indexable.slug}`);
        }

        prepare<{ contentId: number }, void>(sql`
          DELETE FROM content_images
          WHERE
            content_id = :contentId
        `).run({ contentId });

        prepare<{ contentId: number }, void>(sql`
          DELETE FROM content_audio
          WHERE
            content_id = :contentId
        `).run({ contentId });

        prepare<{ contentId: number }, void>(sql`
          DELETE FROM content_links
          WHERE
            content_id = :contentId
        `).run({ contentId });

        prepare<{ contentId: number }, void>(sql`
          DELETE FROM content_youtube
          WHERE
            content_id = :contentId
        `).run({ contentId });

        prepare<{ contentId: number }, void>(sql`
          DELETE FROM content_tweets
          WHERE
            content_id = :contentId
        `).run({ contentId });

        for (const image of extracted.images) {
          ADD_CONTENT_IMAGE.run({
            contentId,
            imageUrl: image,
          });
        }

        for (const link of extracted.links) {
          ADD_CONTENT_LINK.run({
            contentId,
            linkUrl: link,
          });
        }
        for (const youtube of extracted.youtubeVideos) {
          ADD_CONTENT_YOUTUBE.run({
            contentId,
            youtubeToken: youtube.token,
          });
        }
        for (const audio of extracted.audioFiles) {
          ADD_CONTENT_AUDIO.run({
            contentId,
            audioUrl: audio.src,
          });
        }
        for (const tweet of extracted.tweets) {
          ADD_CONTENT_TWEET.run({
            contentId,
            tweetStatus: tweet.statusId,
          });
        }
      });

      retryBusy(() => indexTransaction());

      for (const image of extracted.images) {
        const existingImage = HAS_IMAGE_METADATA.get({ imageUrl: image });
        if (!existingImage) {
          let buffer: Buffer;
          if (image.startsWith("/")) {
            const fullPath = join(publicDirectory, image);
            try {
              buffer = fs.readFileSync(fullPath);
            } catch {
              console.error("Failed to read image metadata", fullPath);
              continue;
            }
          } else if (image.startsWith("https://")) {
            const response = await fetch(image);
            if (!response.ok) {
              console.error("Failed to fetch image metadata", image);
              continue;
            }
            const arrayBuffer = await response.arrayBuffer();
            buffer = Buffer.from(arrayBuffer);
          } else {
            console.error("Unknown image URL", image);
            continue;
          }
          const dimensions = imageSize(buffer);
          ADD_IMAGE_METADATA.run({
            imageUrl: image,
            width: dimensions.width,
            height: dimensions.height,
          });
        }
      }
    }
  }
  // Check for indexed entries that no longer exist, and clean them up
  for (const entry of ALL_SEARCH_ENTRIES.all()) {
    const stubID = getStubId(entry.page_type, entry.slug);
    if (!stubIDs.has(stubID)) {
      console.log("SCRUB", stubID);
      const args = { slug: entry.slug, pageType: entry.page_type };
      // `tts` references `content` without ON DELETE CASCADE, so its row must
      // go first or the delete fails the foreign key check.
      db.transaction(() => {
        DELETE_ENTRY_TTS.run(args);
        DELETE_ENTRY.run(args);
      })();
    }
  }

  // Recompute the rank of all pages
  updateRank();
}

function getStubId(pageType: string, slug: string): string {
  return `${pageType}:${slug}`;
}

function stripStructuredMetadata(metadata: {
  title?: string;
  summary?: string;
  summary_image?: string;
  tags?: string;
}): Object {
  const copy = { ...metadata };
  delete copy.title;
  delete copy.summary_image;
  delete copy.summary;
  delete copy.tags;
  return copy;
}

function retryBusy(fn: () => void, retries = 10, delayMs = 100): void {
  while (true) {
    try {
      return fn();
    } catch (err: any) {
      if (err.code !== "SQLITE_BUSY" || retries-- <= 0) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delayMs);
    }
  }
}

const ALL_SEARCH_ENTRIES = prepare<[], { page_type: string; slug: string }>(sql`
  SELECT
    slug,
    page_type
  FROM
    content;
`);

const DELETE_ENTRY_TTS = prepare<{ slug: string; pageType: string }, void>(sql`
  DELETE FROM tts
  WHERE
    content_id IN (
      SELECT
        id
      FROM
        content
      WHERE
        slug = :slug
        AND page_type = :pageType
    );
`);

const DELETE_ENTRY = prepare<{ slug: string; pageType: string }, void>(sql`
  DELETE FROM content
  WHERE
    slug = :slug
    AND page_type = :pageType;
`);

const GET_LAST_UPDATED_PAGE_AND_SLUG = prepare<
  { pageType: string; slug: string },
  { last_updated: number }
>(sql`
  SELECT
    last_updated
  FROM
    content
  WHERE
    page_type = :pageType
    AND slug = :slug
`);

const GET_CONTENT_ID = prepare<
  { pageType: string; slug: string },
  { id: number }
>(sql`
  SELECT
    id
  FROM
    content
  WHERE
    page_type = :pageType
    AND slug = :slug
`);

const ADD_CONTENT_IMAGE = prepare<{
  contentId: number;
  imageUrl: string;
}>(sql`
  INSERT INTO
    content_images (content_id, image_url)
  VALUES
    (:contentId, :imageUrl)
`);

const HAS_IMAGE_METADATA = prepare<{
  imageUrl: string;
}>(sql`
  SELECT
    image_url
  FROM
    image_metadata
  WHERE
    image_url = :imageUrl
`);

const ADD_IMAGE_METADATA = prepare<{
  imageUrl: string;
  width: number;
  height: number;
}>(sql`
  INSERT INTO
    image_metadata (image_url, width, height)
  VALUES
    (:imageUrl, :width, :height)
`);

const ADD_CONTENT_LINK = prepare<{
  contentId: number;
  linkUrl: string;
}>(sql`
  INSERT INTO
    content_links (content_id, link_url)
  VALUES
    (:contentId, :linkUrl)
`);
const ADD_CONTENT_YOUTUBE = prepare<{
  contentId: number;
  youtubeToken: string;
}>(sql`
  INSERT INTO
    content_youtube (content_id, youtube_token)
  VALUES
    (:contentId, :youtubeToken)
`);
const ADD_CONTENT_AUDIO = prepare<{
  contentId: number;
  audioUrl: string;
}>(sql`
  INSERT INTO
    content_audio (content_id, audio_url)
  VALUES
    (:contentId, :audioUrl)
`);
const ADD_CONTENT_TWEET = prepare<{
  contentId: number;
  tweetStatus: string;
}>(sql`
  INSERT INTO
    content_tweets (content_id, tweet_status)
  VALUES
    (:contentId, :tweetStatus)
`);

// Maximum number of retries on SQLITE_BUSY error
// const MAX_BUSY_RETRIES = 5;
// Delay between retries in ms
// const RETRY_DELAY_MS = 100;

type LeafDirectiveNode =
  | { name: "audio"; attributes: { src: string } }
  | { name: "tweet"; attributes: { status: string } }
  | { name: "youtube"; attributes: { token: string; vertical?: any } }
  | { name: "__unknown" };

function extract(rawAst: Node): {
  links: Array<string>;
  images: Array<string>;
  youtubeVideos: Array<YoutubeVideo>;
  audioFiles: Array<AudioFile>;
  tweets: Array<Tweet>;
} {
  const links: Array<string> = [];
  const images: Array<string> = [];
  const youtubeVideos: Array<YoutubeVideo> = [];
  const audioFiles: Array<AudioFile> = [];
  const tweets: Array<Tweet> = [];

  visit(rawAst, "link", (node: any) => {
    links.push(node.url);
  });

  visit(rawAst, "image", (node: any) => {
    images.push(node.url);
  });

  visit(rawAst, "leafDirective", (node: LeafDirectiveNode) => {
    if (node.name === "youtube") {
      youtubeVideos.push(
        new YoutubeVideo(
          node.attributes.token,
          Boolean(node.attributes.vertical),
        ),
      );
    } else if (node.name === "audio") {
      audioFiles.push(new AudioFile(node.attributes.src));
    } else if (node.name === "tweet") {
      tweets.push(new Tweet(node.attributes.status));
    }
  });
  return {
    links,
    images,
    youtubeVideos,
    audioFiles,
    tweets,
  };
}

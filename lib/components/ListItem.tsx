import Image from "next/image";
import Link from "next/link";
import DateString from "./DateString";
import DraftBadge from "./DraftBadge";
import { Content } from "../data";
import {
  ContentDateViewTransition,
  ImageViewTransition,
  ContentTileViewTransition,
} from "./ViewTransitions";
import { THUMBNAIL_SIZES } from "./thumbnail";

type ContentProps = {
  item: Content;
};

export default function ContentListItem({ item }: ContentProps) {
  const summary = item.summary == null ? undefined : item.summary();
  const summaryImage = item.summaryImage();
  return (
    <ListItem
      summaryImage={summaryImage}
      title={item.title()}
      id={item.id()}
      // The canonical URL. item.url() still has the old /blog/ or /notes/
      // prefix, which costs two 308 redirects before the page can render.
      url={`/${item.slug()}/`}
      summary={summary}
      date={item.dateObj()}
      isDraft={item.isDraft()}
    >
      {summary ? <p>{summary}</p> : null}
    </ListItem>
  );
}

type Props = React.PropsWithChildren<{
  id?: string;
  summaryImage: string | undefined;
  title: string;
  summary?: string;
  url: string;
  date?: Date;
  isDraft: boolean;
}>;

export function ListItem({
  id,
  children,
  summaryImage,
  title,
  url,
  date,
  isDraft,
}: Props) {
  return (
    <>
      <div className="content-list-item flex justify-between markdown">
        <div className="min-w-0 flex-1">
          <ContentTileViewTransition id={id}>
            <h2 className="list-item-title break-words">
              <Link href={url} prefetch={true}>
                {title}
              </Link>
            </h2>
          </ContentTileViewTransition>
          {date && (
            <ContentDateViewTransition id={id}>
              <span className="list-item-date block mb-2 text-small text-muted">
                <DateString date={date} />
                {isDraft && <DraftBadge />}
              </span>
            </ContentDateViewTransition>
          )}
          {children}
        </div>
        {summaryImage ? (
          <Link href={url} prefetch={true}>
            <span className="h-28 md:h-32 aspect-square sm:aspect-video relative block">
              <ImageViewTransition id={summaryImage}>
                {/* Not `priority`: lists can hold every post, and eager
                    thumbnails (with a preload each) would all download up
                    front instead of as they scroll into view. */}
                <Image
                  alt=""
                  fill
                  sizes={THUMBNAIL_SIZES}
                  src={summaryImage}
                  className="list-thumb object-cover"
                />
              </ImageViewTransition>
            </span>
          </Link>
        ) : null}
      </div>
      <hr className="border-0 border-t border-rule" />
    </>
  );
}

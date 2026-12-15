import ListItem from "../../../lib/components/ListItem";
import { ContentConnection } from "../../../lib/data";
import SortSelect from "./SortSelect";
import SearchInput from "./SearchInput";
import { SortOption } from "search-query-dsl";
import Link from "next/link";
import KeyboardList from "../../../lib/components/KeyboardList";
import { ReactNode } from "react";
import { VC } from "../../../lib/VC";
import { Metadata } from "next";

export async function generateMetadata(props): Promise<Metadata> {
  const searchParams = await props.searchParams;
  const title = searchParams.q ? `Posts: "${searchParams.q}"` : "Posts";
  const url = searchParams.q
    ? `https://jordaneldredge.com/posts/?q=${encodeURIComponent(searchParams.q)}`
    : "https://jordaneldredge.com/posts/";
  return {
    title,
    twitter: { title },
    openGraph: { url },
    alternates: { canonical: url },
  };
}

export default async function Posts(props) {
  const searchParams = await props.searchParams;
  const sort: SortOption = searchParams.sort || "best";
  const q = (searchParams.q ?? "").toLowerCase();
  const vc = await VC.create();
  return <PostsStructured vc={vc} q={q} sort={sort} first={null} />;
}

type Props = {
  vc: VC;
  q?: string;
  sort: SortOption;
  title?: string;
  description?: ReactNode;
  hideSearch?: boolean;
  hideSort?: boolean;
  first: number | null;
};

export function PostsStructured({
  vc,
  q,
  sort,
  title = "Posts",
  description = (
    <>
      All <Link href="/posts/?q=is:blog&sort=latest">Blogs Posts</Link> and{" "}
      <Link href="/posts/?q=is:note&sort=latest">Notes</Link>.
    </>
  ),
  hideSearch,
  hideSort,
  first,
}: Props) {
  const result = ContentConnection.searchResult(vc, q ?? "", sort, first);
  const warnings = result.warnings.map((w) => w.message);

  return (
    <>
      <div className="markdown">
        <h1>{title}</h1>
        {/* Description on its own line, then the search box and sort menu
            below it, so text and fields never share a line. */}
        <div className="search-controls pb-5 border-b border-rule">
          <p>{description}</p>
          <div className="flex gap-2">
            {hideSearch || (
              <div className="flex-grow">
                <label className="block">
                  <SearchInput
                    query={q ?? ""}
                    className="w-full"
                    autoFocus={q != null}
                    warnings={warnings}
                  />
                </label>
              </div>
            )}
            {hideSort || (
              <div>
                <label className="block">
                  <SortSelect currentParam={sort} />
                </label>
              </div>
            )}
          </div>
        </div>
        {/* <hr /> */}
      </div>
      {result.value.length === 0 ? (
        <ResultAlternative>
          {q ? <>No results for “{q}”.</> : "No results found."}
        </ResultAlternative>
      ) : hideSearch ? (
        result.value.map((post) => {
          return <ListItem key={post.slug()} item={post} />;
        })
      ) : (
        <KeyboardList>
          {result.value.map((post) => {
            const url = post.url().path();
            return {
              component: <ListItem key={post.slug()} item={post} />,
              key: url,
              url,
            };
          })}
        </KeyboardList>
      )}
    </>
  );
}

function ResultAlternative({ children }) {
  return <p className="search-empty">{children}</p>;
}

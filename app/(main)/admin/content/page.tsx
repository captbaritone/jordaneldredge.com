import { Metadata } from "next";
import Link from "next/link";
import { VC } from "../../../../lib/VC";
import ReindexButton from "./ReindexButton";
import ReindexItemButton from "./ReindexItemButton";
import {
  CONTENT_FILTERS,
  getAllContent,
  isArchived,
  isDraft,
  matchesFilter,
  parseContentFilter,
} from "../data";
import { shortDate } from "../format";

export const metadata: Metadata = {
  title: "Content",
};

export default async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const show = parseContentFilter((await searchParams).show);
  const vc = await VC.create();
  const content = getAllContent(vc);
  const shown = content.filter((item) => matchesFilter(item, show));

  return (
    <>
      <div className="admin-toolbar">
        <nav className="admin-filters" aria-label="Filter content">
          {CONTENT_FILTERS.map(({ value, label }) => (
            <Link
              key={value}
              href={value === "all" ? "/admin/content" : `?show=${value}`}
              aria-current={value === show ? "page" : undefined}
            >
              <span className="admin-filter-label">{label}</span>
              <span className="admin-count">
                {content
                  .filter((item) => matchesFilter(item, value))
                  .length.toLocaleString()}
              </span>
            </Link>
          ))}
        </nav>
        <ReindexButton />
      </div>

      {shown.length === 0 ? (
        <p className="admin-empty">Nothing here.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th className="admin-wide-only">Type</th>
                <th className="admin-num">Date</th>
                <th className="admin-actions has-reindex">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => {
                const path = item.url().path();
                return (
                  <tr key={item.id()}>
                    <td className="admin-primary">
                      <Link href={path}>{item.title()}</Link>
                      {isDraft(item) && (
                        <span className="admin-status is-draft">Draft</span>
                      )}
                      {isArchived(item) && (
                        <span className="admin-status is-archived">
                          Archived
                        </span>
                      )}
                      <span className="admin-sub">{path}</span>
                    </td>
                    <td className="admin-muted admin-wide-only">
                      {item.pageType() === "post" ? "Post" : "Note"}
                    </td>
                    <td className="admin-muted admin-num">
                      {shortDate(item.dateObj())}
                    </td>
                    <td className="admin-actions">
                      <Link href={`/debug/content/${item.slug()}`}>Debug</Link>
                      <ReindexItemButton
                        pageType={item.pageType()}
                        slug={item.slug()}
                        title={item.title()}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

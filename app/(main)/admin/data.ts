import { prepare, sql } from "../../../lib/db";
import Content, { type ContentDBRow } from "../../../lib/data/Content";
import { VC } from "../../../lib/VC";
import { parseDbTime } from "./format";

// Read from the table directly: search always leaves out archived content.
const GET_ALL_CONTENT = prepare<[], ContentDBRow>(sql`
  SELECT
    *
  FROM
    content
  ORDER BY
    DATE DESC
`);

// Every piece of content, drafts and archived included, newest first.
// `Content.getByRow` would hide drafts from anyone without draft access,
// but the admin layout has already checked access (and lets anyone in under
// `pnpm dev`), so every row is shown.
export function getAllContent(vc: VC): Content[] {
  return GET_ALL_CONTENT.all().map((row) => new Content(row, vc));
}

export type ContentFilter = "all" | "post" | "note" | "draft" | "archived";

export const CONTENT_FILTERS: { value: ContentFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "post", label: "Posts" },
  { value: "note", label: "Notes" },
  { value: "draft", label: "Drafts" },
  { value: "archived", label: "Archived" },
];

export function isDraft(item: Content): boolean {
  return !!item.metadata().draft;
}

export function isArchived(item: Content): boolean {
  return !!item.metadata().archive;
}

export function matchesFilter(item: Content, filter: ContentFilter): boolean {
  switch (filter) {
    case "all":
      return true;
    case "post":
    case "note":
      return item.pageType() === filter;
    case "draft":
      return isDraft(item);
    case "archived":
      return isArchived(item);
  }
}

export function parseContentFilter(value: unknown): ContentFilter {
  return CONTENT_FILTERS.some((f) => f.value === value)
    ? (value as ContentFilter)
    : "all";
}

export type PasteRow = {
  id: number;
  fileName: string;
  size: number;
  createdAt: Date;
  authorId: number;
  username: string | null;
};

const GET_ALL_PASTES = prepare<
  [],
  {
    id: number;
    file_name: string;
    size: number;
    created_at: string;
    author_id: number;
    username: string | null;
  }
>(sql`
  SELECT
    p.id,
    p.file_name,
    octet_length (p.content) AS size,
    p.created_at,
    p.author_id,
    u.username
  FROM
    pastes p
    LEFT JOIN users u ON p.author_id = u.id
  ORDER BY
    p.created_at DESC
`);

// Every paste with its author, newest first.
export function getAllPastes(): PasteRow[] {
  return GET_ALL_PASTES.all().map((row) => ({
    id: row.id,
    fileName: row.file_name,
    size: row.size,
    createdAt: parseDbTime(row.created_at),
    authorId: row.author_id,
    username: row.username,
  }));
}

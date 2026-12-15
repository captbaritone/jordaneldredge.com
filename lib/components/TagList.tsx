import React from "react";
import Link from "next/link";
import { TagSet } from "../data/TagSet";

type Props = {
  tagSet: TagSet;
};

export default function TagList({ tagSet }: Props) {
  const tags = tagSet.tags();
  return (
    <div className="post-tags mt-12 border-t border-rule">
      <div className="pt-5 pb-2 text-small text-muted">
        <span>Tags:</span>{" "}
        {tags.map((tag, i) => (
          <React.Fragment key={tag.url().path()}>
            {i > 0 && ", "}
            <Link
              href={{ pathname: tag.url().path() }}
              className="transition-colors hover:text-accent"
            >
              {tag.name()}
            </Link>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

"use server";

import { revalidatePath } from "next/cache";
import { reindex, type PageType } from "../../../../lib/data/Indexable";
import { userCanReindexContent } from "../../../../lib/session";
import { allowedInDev } from "../access";

async function assertCanReindex() {
  if (!(await allowedInDev(userCanReindexContent))) {
    throw new Error("You do not have permission to reindex content");
  }
}

// Index everything whose source changed since it was last indexed.
export async function reindexChanged(): Promise<void> {
  await assertCanReindex();
  await reindex({ force: false, filter: null });
  revalidatePath("/admin", "layout");
}

// Re-read one item from its source, whether or not it looks changed.
export async function reindexItem(
  pageType: PageType,
  slug: string,
): Promise<void> {
  await assertCanReindex();
  await reindex({ force: true, filter: null, only: { pageType, slug } });
  revalidatePath("/admin", "layout");
}

// Under `pnpm dev` the admin can be used without signing in, so it can be
// checked locally. Reindexing (which only touches the local database) is
// allowed too; role changes and deletes keep their admin checks.
export async function allowedInDev(
  check: () => Promise<boolean>,
): Promise<boolean> {
  return process.env.NODE_ENV === "development" || (await check());
}

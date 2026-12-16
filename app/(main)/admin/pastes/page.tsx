import { Metadata } from "next";
import Link from "next/link";
import { userCanViewAnyPaste } from "../../../../lib/session";
import { notFound } from "next/navigation";
import { Bytes } from "../../../../lib/components/Bytes";
import { getAllPastes } from "../data";
import { allowedInDev } from "../access";
import { fullTime, timeAgo } from "../format";

export const metadata: Metadata = {
  title: "Pastes",
};

export default async function AdminPastes() {
  if (!(await allowedInDev(userCanViewAnyPaste))) {
    notFound();
  }
  const pastes = getAllPastes();

  return (
    <>
      <div className="admin-toolbar">
        <p className="admin-note">Every paste, by any account, newest first.</p>
        <Link href="/paste/create" className="admin-button">
          New paste
        </Link>
      </div>

      {pastes.length === 0 ? (
        <p className="admin-empty">
          No pastes yet. Make one with the button above or the je CLI.
        </p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Owner</th>
                <th className="admin-wide-only">Created</th>
                <th className="admin-num">Size</th>
                <th className="admin-actions">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pastes.map((paste) => (
                <tr key={paste.id}>
                  <td className="admin-primary">
                    <Link href={`/paste/${paste.id}/`}>
                      {paste.fileName || "Untitled paste"}
                    </Link>
                  </td>
                  <td className="admin-muted">
                    {paste.username ?? `Deleted account #${paste.authorId}`}
                  </td>
                  <td
                    className="admin-muted admin-wide-only"
                    title={fullTime(paste.createdAt)}
                  >
                    {timeAgo(paste.createdAt)}
                  </td>
                  <td className="admin-muted admin-num">
                    <Bytes bytes={paste.size} />
                  </td>
                  <td className="admin-actions">
                    {paste.fileName && (
                      <Link href={`/paste/${paste.id}/${paste.fileName}`}>
                        Raw
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

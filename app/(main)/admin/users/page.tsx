import { getSession, userCanManageRoles } from "../../../../lib/session";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import UserRoleForm from "./UserRoleForm";
import DeleteUserButton from "./DeleteUserButton";
import { getAllRoles } from "../../../../lib/roles";
import { User } from "../../../../lib/data/User";
import { fullTime, parseDbTime, shortDate, timeAgo } from "../format";
import { allowedInDev } from "../access";

export const metadata: Metadata = {
  title: "Users",
};

export default async function ManageUsers() {
  if (!(await allowedInDev(userCanManageRoles))) {
    notFound();
  }
  const { userId: currentUserId } = await getSession();
  const users = User.findAll();
  const roles = getAllRoles().filter((role) => role !== "anonymous");

  return (
    <>
      <div className="admin-toolbar">
        <p className="admin-note">
          Trusted accounts can make pastes. Admins can do everything here.
        </p>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Role</th>
              <th className="admin-wide-only">Joined</th>
              <th className="admin-num">Last sign-in</th>
              <th className="admin-actions">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isYou = user.id === currentUserId;
              const joined = parseDbTime(user.created_at);
              const lastLogin =
                user.last_login != null ? parseDbTime(user.last_login) : null;
              return (
                <tr key={user.id}>
                  <td className="admin-primary">
                    {user.display_name || user.username}
                    {isYou && <span className="admin-status">You</span>}
                    {user.display_name &&
                      user.display_name !== user.username && (
                        <span className="admin-sub">{user.username}</span>
                      )}
                  </td>
                  <td>
                    <UserRoleForm
                      userId={user.id}
                      username={user.username}
                      currentRole={user.role}
                      roles={roles}
                      // Changing your own role could lock you out of this page.
                      disabled={isYou}
                    />
                  </td>
                  <td
                    className="admin-muted admin-wide-only"
                    title={fullTime(joined)}
                  >
                    {shortDate(joined)}
                  </td>
                  <td
                    className="admin-muted admin-num"
                    title={lastLogin ? fullTime(lastLogin) : undefined}
                  >
                    {lastLogin ? timeAgo(lastLogin) : "Never"}
                  </td>
                  <td className="admin-actions">
                    {user.role !== "admin" && (
                      <DeleteUserButton
                        userId={user.id}
                        username={user.username}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

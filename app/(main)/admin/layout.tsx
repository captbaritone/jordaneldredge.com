import { userCanViewAdminUI } from "../../../lib/session";
import { allowedInDev } from "./access";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import AdminNav from "./AdminNav";
import "./admin.css";

export const metadata: Metadata = {
  title: {
    template: "%s / Admin",
    default: "Admin",
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const canViewAdminUI = await allowedInDev(userCanViewAdminUI);
  if (!canViewAdminUI) {
    notFound();
  }

  return (
    <div className="admin">
      <header className="admin-header">
        <h1 className="admin-title">Admin</h1>
        <AdminNav />
      </header>
      {children}
    </div>
  );
}

import { redirect } from "next/navigation";

// There's no overview: the admin opens on the content list.
export default function AdminIndex() {
  redirect("/admin/content");
}

import { redirect } from "next/navigation";

// Clients now lives on the combined Industry & Clients page.
export default function ClientsPage() {
  redirect("/industry#clients");
}

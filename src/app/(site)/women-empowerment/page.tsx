import type { Metadata } from "next";
import CsrPage from "@/components/CsrPage";
import { getCsrContent } from "@/lib/page-content";

export async function generateMetadata(): Promise<Metadata> {
  const card = (await getCsrContent()).women;
  return { title: card.pageTitle || "Women Empowerment", description: card.text };
}

export default function WomenEmpowermentPage() {
  return <CsrPage page="women" />;
}

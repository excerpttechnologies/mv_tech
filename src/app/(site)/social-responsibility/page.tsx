import type { Metadata } from "next";
import CsrPage from "@/components/CsrPage";
import { getCsrContent } from "@/lib/page-content";

export async function generateMetadata(): Promise<Metadata> {
  const card = (await getCsrContent()).environment;
  return { title: card.pageTitle || "Social Responsibility", description: card.text };
}

export default function SocialResponsibilityPage() {
  return <CsrPage page="environment" />;
}

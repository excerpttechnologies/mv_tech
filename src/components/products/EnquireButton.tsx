"use client";

import { MessageSquareQuote } from "lucide-react";
import { useQuote } from "@/components/forms/QuoteModal";

export default function EnquireButton({ product }: { product: string }) {
  const { openQuote } = useQuote();
  return (
    <button
      type="button"
      onClick={() => openQuote(product)}
      className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(10_92_224/0.7)] transition hover:-translate-y-0.5 hover:bg-brand-700"
    >
      <MessageSquareQuote className="h-4 w-4" />
      Enquire Now
    </button>
  );
}

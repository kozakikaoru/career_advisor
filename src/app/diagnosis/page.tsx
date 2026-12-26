import type { Metadata } from "next";
import { Suspense } from "react";
import { Wizard } from "@/components/wizard/Wizard";

export const metadata: Metadata = {
  title: "診断",
};

export default function DiagnosisPage() {
  // useSearchParams を使う Wizard を Suspense で包む(Next.js 16 / App Router 要件)。
  return (
    <Suspense fallback={null}>
      <Wizard />
    </Suspense>
  );
}

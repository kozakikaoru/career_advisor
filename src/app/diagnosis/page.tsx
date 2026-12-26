import type { Metadata } from "next";
import { Wizard } from "@/components/wizard/Wizard";

export const metadata: Metadata = {
  title: "診断",
};

export default function DiagnosisPage() {
  return <Wizard />;
}

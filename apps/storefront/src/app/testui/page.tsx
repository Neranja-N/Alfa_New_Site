import type { Metadata } from "next";
import { TestUiPlaygroundClient } from "@/components/testui/TestUiPlaygroundClient";

export const metadata: Metadata = {
  title: "UI Animation & Interactive Effects Lab (Temporary Preview) | Alfa Energy Tech",
  robots: { index: false, follow: false },
};

export default function TestUiPage() {
  return <TestUiPlaygroundClient />;
}

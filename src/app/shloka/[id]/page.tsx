import type { Metadata } from "next";
import { ShlokaScreen } from "@/components/ShlokaScreen";
import { ShlokaGate } from "@/components/SignIn";

export const metadata: Metadata = { title: "Shloka" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ShlokaGate><ShlokaScreen id={id} /></ShlokaGate>;
}

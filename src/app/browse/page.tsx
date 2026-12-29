import type { Metadata } from "next";
import { BrowseScreen } from "@/components/BrowseScreen";
import { Gate } from "@/components/SignIn";

export const metadata: Metadata = { title: "Browse" };

export default function Page() {
  return (
    <Gate title="Browse" reason="Sign in to explore every shloka and song.">
      <BrowseScreen />
    </Gate>
  );
}

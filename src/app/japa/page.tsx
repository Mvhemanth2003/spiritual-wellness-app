import type { Metadata } from "next";
import { JapaScreen } from "@/components/JapaScreen";
import { Gate } from "@/components/SignIn";

export const metadata: Metadata = { title: "Japa" };

export default function Page() {
  return (
    <Gate title="Japa" reason="Sign in to count your chanting and keep a daily streak.">
      <JapaScreen />
    </Gate>
  );
}

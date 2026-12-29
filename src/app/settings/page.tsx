import type { Metadata } from "next";
import { SettingsScreen } from "@/components/SettingsScreen";
import { Gate } from "@/components/SignIn";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <Gate title="Settings" reason="Sign in to set your daily shloka and manage your account.">
      <SettingsScreen />
    </Gate>
  );
}

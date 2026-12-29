import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms of use" };

export default function Page() {
  return (
    <main className="page prose">
      <Link href="/">Back to Shlokya</Link>
      <h1 style={{ marginTop: 20 }}>Terms of use</h1>
      <p><strong>Draft.</strong> These terms need a legal review before launch.</p>
      <h2>What Shlokya is</h2>
      <p>Shlokya suggests verses and songs from Sanatana Dharma. The verses come from scripture and tradition. The words that explain them come from a guide, never from a deity.</p>
      <h2>What it is not</h2>
      <p>Shlokya is not medical, mental health, legal or financial advice, and no verse or product is a cure. If you or someone near you is in danger in India, call 112. For free mental health support, call Tele-MANAS on 14416.</p>
      <h2>Using it well</h2>
      <p>You must be 13 or older. Please don't use Shlokya to harm others or to disrupt the service.</p>
    </main>
  );
}

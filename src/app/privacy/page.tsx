import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <main className="page prose">
      <Link href="/">Back to Shlokya</Link>
      <h1 style={{ marginTop: 20 }}>Privacy policy</h1>
      <p><strong>Draft.</strong> This describes how Shlokya is designed to work. It needs a legal review, a contact address and the names of the final service providers before launch.</p>
      <h2>Your conversations</h2>
      <p>We don't save what you say or type. Your words are used to find a verse and are gone when you close the conversation. To do this, they are sent to our server and to the AI service that helps choose the verse.</p>
      <h2>Your voice</h2>
      <p>When you tap the microphone, your browser turns speech into text. Some browsers send the audio to their own provider to do this. We receive only the text. You can always type instead.</p>
      <h2>What we keep</h2>
      <ul><li>Your name and email address from Google, to sign you in</li><li>Your reminder time, if you turn reminders on</li><li>Your japa count and appearance setting, on your own device</li></ul>
      <h2>Songs and links</h2>
      <p>Songs may open YouTube, which has its own privacy policy.</p>
      <h2>Age</h2>
      <p>You must be 13 or older to have an account.</p>
      <h2>Deleting your data</h2>
      <p>Choose Delete account in Settings to remove your account and everything linked to it.</p>
    </main>
  );
}

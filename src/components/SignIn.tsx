"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { isMock } from "@/lib/api/client";
import { chosenDeity, session, signIn } from "@/lib/session";
import { useMode } from "@/lib/theme";
import { Nav } from "./Nav";
import { Scene } from "./Scene";

export function SignInForm({ onDone }: { onDone?(): void }) {
  const [agreed, setAgreed] = useState(false);
  const [asked, setAsked] = useState(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!agreed) return setAsked(true);
        signIn();
        onDone?.();
      }}
    >
      <label className="check">
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} aria-describedby={asked && !agreed ? "agree-error" : undefined} />
        <span>I am 13 or older and accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</span>
      </label>
      {asked && !agreed && <p id="agree-error" className="error" role="alert">Tick the box to continue.</p>}
      <button className="primary">Continue with Google</button>
      {isMock && <p className="quiet">Preview: this signs you in on this device only. No Google account is used.</p>}
    </form>
  );
}

function Welcome({ title, reason }: { title: string; reason: string }) {
  return (
    <>
      <Scene deity={chosenDeity.use()} mode={useMode()} phase="home" />
      <main className="welcome"><div><h1>{title}</h1><p>{reason}</p><SignInForm /></div></main>
    </>
  );
}

/** Shows a page only to people who are signed in. */
export function Gate({ title, reason, children }: { title: string; reason: string; children: ReactNode }) {
  const { signedIn } = session.use();
  return (
    <>
      {signedIn ? children : (
        <Welcome title={title} reason={reason} />
      )}
      <Nav />
    </>
  );
}

/** The verse page fills the screen, so it has no tabs once the person is signed in. */
export function ShlokaGate({ children }: { children: ReactNode }) {
  const { signedIn } = session.use();
  return signedIn ? children : <Gate title="A shloka for you" reason="Sign in to read this shloka and its meaning.">{null}</Gate>;
}

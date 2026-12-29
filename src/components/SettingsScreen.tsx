"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getApi, isMock } from "@/lib/api/client";
import { deityById } from "@/data/library";
import { chosenDeity, clearDevice, signOut } from "@/lib/session";
import { createStore } from "@/lib/store";
import { look, type Look } from "@/lib/theme";
import { DeityPicker, Face } from "./DeityPicker";
import { Sheet } from "./Sheet";

const reminder = createStore("shlokya.reminder", { enabled: false, time: "07:00" });

export function SettingsScreen() {
  const router = useRouter();
  const saved = reminder.use();
  const chosenLook = look.use();
  const companion = chosenDeity.use();
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  const save = async (next: { enabled: boolean; time: string }) => {
    setNote("");
    if (next.enabled && !saved.enabled) {
      if (!("Notification" in window)) return setNote("This browser can't show reminders. Install the app or try another browser.");
      const allowed = await Notification.requestPermission();
      if (allowed !== "granted") return setNote("Notifications are blocked. Allow them for Shlokya in your browser settings, then turn this on.");
    }
    const before = reminder.get();
    reminder.set(next);
    try {
      await (await getApi()).saveReminder({ ...next, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
      if (next.enabled) setNote(isMock ? "Saved. Preview: reminders will be sent once the backend is connected." : `You'll get a shloka each day at ${next.time}.`);
    } catch {
      reminder.set(before);
      setNote("Your reminder wasn't saved. Check your connection, then try again.");
    }
  };

  const remove = async () => {
    setDeleting(true);
    setFailed(false);
    try {
      await (await getApi()).deleteAccount();
      clearDevice();
      // A full load clears everything still held in memory.
      window.location.assign("/");
    } catch {
      setDeleting(false);
      setFailed(true);
    }
  };

  return (
    <main className="page narrow">
      <h1>Settings</h1>
      <h2>Who you sit with</h2>
      <button className="row companion" onClick={() => setPicking(true)}>
        <Face id={companion} size={60} />
        <span className="row-text"><b>{deityById(companion).name}</b><span>In Talk and Japa</span></span>
        <span className="row-end">Change</span>
      </button>
      <DeityPicker open={picking} onClose={() => setPicking(false)} title="Who would you like to sit with?" value={companion} onChange={chosenDeity.set} />

      <h2>Daily shloka</h2>
      <label className="setting"><span>Remind me each day<span>One shloka, at the time you choose</span></span><input type="checkbox" role="switch" className="toggle" checked={saved.enabled} onChange={(event) => void save({ ...saved, enabled: event.target.checked })} /></label>
      {saved.enabled && <label className="setting"><span>Time</span><input type="time" required value={saved.time} onChange={(event) => event.target.value && void save({ ...saved, time: event.target.value })} /></label>}
      <p className="quiet" role="status" style={{ marginTop: note ? 12 : 0 }}>{note}</p>

      <h2>Appearance</h2>
      <div className="segments" role="radiogroup" aria-label="Appearance">
        {(["auto", "day", "night"] as Look[]).map((value) => (
          <label key={value}><input type="radio" name="look" checked={chosenLook === value} onChange={() => look.set(value)} />{{ auto: "Same as phone", day: "Daybreak", night: "Night" }[value]}</label>
        ))}
      </div>

      <h2>About</h2>
      <Link className="row" href="/privacy">Privacy policy</Link>
      <Link className="row" href="/terms">Terms of use</Link>

      <h2>Account</h2>
      <button className="row" onClick={() => (signOut(), router.push("/"))}>Sign out</button>
      <button className="row error" onClick={() => setConfirming(true)}>Delete account</button>

      <Sheet open={confirming} onClose={() => setConfirming(false)} title="Delete your account?">
        <p>This removes your account, japa count and settings. It can't be undone.</p>
        {failed && <p className="error" role="alert">Your account wasn't deleted. Check your connection, then try again.</p>}
        <button className="primary" disabled={deleting} onClick={() => void remove()}>Delete account</button>
        <button className="plain wide" onClick={() => setConfirming(false)}>Keep account</button>
      </Sheet>
    </main>
  );
}

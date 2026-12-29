"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { deities, deityById } from "@/data/library";
import { getApi } from "@/lib/api/client";
import { ApiError, type Message, type Product, type Shloka, type SuggestResponse } from "@/lib/api/types";
import { chosenDeity, freeTalkUsed, session } from "@/lib/session";
import { useMode } from "@/lib/theme";
import { useListening, useSpeaking, type VoiceProblem } from "@/lib/voice";
import { DeityPicker, Face } from "./DeityPicker";
import { Icon } from "./Icon";
import { Nav } from "./Nav";
import { Scene, type Phase } from "./Scene";
import { Sheet } from "./Sheet";
import { SignInForm } from "./SignIn";
import { SongRow } from "./SongRow";
import { Verse } from "./Verse";

type Suggestions = Extract<SuggestResponse, { type: "suggestions" }>;
type Support = Extract<SuggestResponse, { type: "support" }>;
type View = { phase: Phase; line: string; retry?: boolean; support?: Support; found?: Suggestions; comfort?: Shloka };

const voiceProblems: Record<VoiceProblem, string> = {
  unsupported: "This browser can't listen. Please type instead.",
  blocked: "The microphone is blocked. Allow it in your browser settings, or type instead.",
  silent: "I didn't hear anything. Tap to try again, or type instead.",
  network: "Listening needs a connection. Please type instead.",
};

/** Ways to begin, for someone who can't find the words. */
const starters = ["I'm worried about my exam", "I lost someone I love", "I keep getting angry", "I feel alone", "I'm starting something new", "I can't stop thinking"];
const pull = (pixels: number) => document.documentElement.style.setProperty("--pull", String(pixels));

export function TalkScreen() {
  const id = chosenDeity.use();
  const deity = deityById(id);
  const mode = useMode();
  const { signedIn } = session.use();
  const freeUsed = freeTalkUsed.use();
  const [view, setView] = useState<View>({ phase: "home", line: "" });
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState("");
  const [from, setFrom] = useState<"left" | "right">();
  const [sheet, setSheet] = useState<"signin" | "deities" | null>(null);
  const messages = useRef<Message[]>([]);
  const scroller = useRef<HTMLElement>(null);
  const request = useRef<AbortController | null>(null);
  const swipe = useRef<number | null>(null);
  const { phase } = view;
  const home = phase === "home";
  const line = view.line || (home ? deity.greeting : "");

  const ask = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setView({ phase: "thinking", line: "" });
    try {
      const response = await (await getApi()).suggest({ deity: chosenDeity.get(), messages: messages.current }, controller.signal);
      if (controller.signal.aborted) return;
      if (response.type === "followup") {
        messages.current = [...messages.current, { role: "assistant", text: response.question }];
        setView({ phase: "asking", line: response.question });
      } else if (response.type === "nomatch") {
        messages.current = [];
        setView({ phase: "asking", line: response.message });
      } else if (response.type === "support") {
        setTyping(false);
        setView({ phase: "asking", line: "", support: response });
      } else {
        freeTalkUsed.set(true);
        setTyping(false);
        setView({ phase: "verse", line: "", found: response });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      const code = error instanceof ApiError ? error.code : "server";
      if (code === "signed_out") setSheet("signin");
      setView({
        phase: "asking",
        retry: code !== "limit" && code !== "signed_out",
        line: {
          offline: "You're offline. Your words are still here. Connect, then try again.",
          signed_out: "Sign in to continue this conversation.",
          limit: "You've reached today's limit. You can talk again tomorrow, and Browse is still open.",
          server: "The answer didn't come through. Your words are still here.",
        }[code],
      });
    }
  }, []);

  const send = useCallback((text: string) => {
    messages.current = [...messages.current, { role: "user", text }];
    setSaid(text);
    setDraft("");
    void ask();
  }, [ask]);

  const listening = useListening({
    onText: (text) => setView({ phase: "listening", line: text }),
    onDone: send,
    onProblem: (problem) => {
      setView({ phase: messages.current.length ? "asking" : "home", line: voiceProblems[problem] });
      if (problem !== "silent") setTyping(true);
    },
  });
  const { cancel } = listening;

  const reset = useCallback(() => {
    request.current?.abort();
    cancel();
    messages.current = [];
    setTyping(false);
    setDraft("");
    setSaid("");
    setView({ phase: "home", line: "" });
  }, [cancel]);

  // The phone's back button ends the conversation before it leaves the app.
  const away = !home;
  useEffect(() => {
    if (!away) return;
    history.pushState({ ...history.state, shlokyaTalk: true }, "");
    const back = () => reset();
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [away, reset]);
  const close = () => (history.state?.shlokyaTalk ? history.back() : reset());

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (phase === "verse") scroller.current?.focus({ preventScroll: true });
  }, [phase]);

  const mayTalk = () => {
    if (home && freeUsed && !signedIn) {
      setSheet("signin");
      return false;
    }
    return true;
  };
  const speak = () => {
    if (phase === "listening") return listening.stop();
    if (!mayTalk()) return;
    setTyping(false);
    setView({ phase: "listening", line: "Listening" });
    listening.start();
  };
  const submit = () => {
    const text = draft.trim();
    if (text && phase !== "thinking") send(text);
  };

  const index = deities.findIndex((entry) => entry.id === id);
  const near = (step: number) => deities[(index + step + deities.length) % deities.length]!;
  const go = (step: number) => {
    setFrom(step > 0 ? "right" : "left");
    chosenDeity.set(near(step).id);
    setView({ phase: "home", line: "" });
  };

  return (
    <>
      <Scene deity={id} mode={mode} phase={view.comfort ? "verse" : phase} scroller={scroller} from={from} />
      <header className="top">
        <span className="brand">Shlokya</span>
        {!home && <button onClick={close}>Close</button>}
      </header>

      {phase !== "verse" && !view.comfort && (
        <main
          className="talk"
          data-typing={typing || undefined}
          onPointerDown={(event) => (swipe.current = home && !typing && !(event.target as Element).closest("button, form") ? event.clientX : null)}
          onPointerUp={(event) => {
            const moved = swipe.current === null ? 0 : event.clientX - swipe.current;
            swipe.current = null;
            pull(0);
            if (Math.abs(moved) > 45) go(moved < 0 ? 1 : -1);
          }}
          onPointerMove={(event) => swipe.current !== null && pull((event.clientX - swipe.current) * 0.6)}
          onPointerCancel={() => ((swipe.current = null), pull(0))}
          onKeyDown={(event) => {
            if (!home || typing || (event.target as Element).closest("textarea")) return;
            if (event.key === "ArrowRight") go(1);
            if (event.key === "ArrowLeft") go(-1);
          }}
        >
          {view.support ? (
            <SupportPanel support={view.support} onComfort={(comfort) => setView({ ...view, comfort })} />
          ) : (
            <div className="talk-panel">
              <div className="names">
                {home && <button onClick={() => go(-1)} aria-label={`Previous: ${near(-1).name}`}><Face id={near(-1).id} size={48} /></button>}
                <h1>{home ? <button onClick={() => setSheet("deities")} aria-label={`${deity.name}. Choose another`}>{deity.name}<Icon name="down" size={20} /></button> : deity.name}</h1>
                {home && <button onClick={() => go(1)} aria-label={`Next: ${near(1).name}`}><Face id={near(1).id} size={48} /></button>}
              </div>
              {said && (phase === "asking" || phase === "thinking") && <p className="said">You said: {said}</p>}
              <p className="line" aria-live={phase === "listening" ? "off" : "polite"}>{line || <span className="waiting">Finding your verse</span>}</p>
              {view.retry && <button className="pill" onClick={() => void ask()}>Try again</button>}
              {typing ? (
                <div className="write">
                  {home && !draft && (
                    <div className="starters" aria-label="Ways to begin" role="group">
                      {starters.map((text) => <button key={text} onClick={() => send(text)}>{text}</button>)}
                    </div>
                  )}
                  <form className="compose" onSubmit={(event) => (event.preventDefault(), submit())}>
                    <textarea name="message" rows={1} value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Your message" placeholder="Tell me what happened" maxLength={600} autoFocus
                      onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submit(); } }} />
                    {draft.trim()
                      ? <button disabled={phase === "thinking"} aria-label="Send"><Icon name="send" /></button>
                      : <button type="button" disabled={phase === "thinking"} aria-label="Speak instead" onClick={speak}><Icon name="mic" /></button>}
                  </form>
                </div>
              ) : (
                <div className="speak">
                  <button className="mic" onClick={speak} disabled={phase === "thinking"} aria-label={phase === "listening" ? "Finish speaking" : "Speak"}>
                    <Icon name={phase === "listening" ? "stop" : "mic"} size={28} />
                  </button>
                  <button className="plain" disabled={phase === "thinking"} onClick={() => mayTalk() && (cancel(), phase === "listening" && setView({ phase: messages.current.length ? "asking" : "home", line: "" }), setTyping(true))}>Type instead</button>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {view.found && <Answer found={view.found} scroller={scroller} onAgain={close} />}
      {view.comfort && view.support && (
        <Verse shloka={view.comfort} scroller={scroller} below="See who you can call">
          <Helplines support={view.support} />
        </Verse>
      )}

      <Nav hidden={phase === "verse" || Boolean(view.comfort)} />

      <Sheet open={sheet === "signin"} onClose={() => setSheet(null)} title="Stay and keep talking">
        <p>Your first conversation was free. Sign in to continue. We don't save your conversations.</p>
        <SignInForm onDone={() => setSheet(null)} />
        <button className="plain wide" onClick={() => setSheet(null)}>Not now</button>
      </Sheet>
      <DeityPicker open={sheet === "deities"} onClose={() => setSheet(null)} title="Who would you like to sit with?" value={id}
        onChange={(next) => (setFrom(undefined), chosenDeity.set(next), setView({ phase: "home", line: "" }))} />
    </>
  );
}

function Answer({ found, scroller, onAgain }: { found: Suggestions; scroller: React.RefObject<HTMLElement | null>; onAgain(): void }) {
  const [index, setIndex] = useState(0);
  const current = found.shlokas[index]!;
  const { speaking, toggle } = useSpeaking(current.why);
  return (
    <Verse key={current.item.id} shloka={current.item} scroller={scroller} below="Read why it suits you">
      <h2>Why this verse, for you</h2>
      <p>{current.why}</p>
      <button className="pill" aria-pressed={speaking} onClick={toggle}><Icon name={speaking ? "pause" : "play"} size={18} /> {speaking ? "Stop" : "Read aloud"}</button>
      {found.shlokas.length > 1 && (
        <>
          <h2>Other verses for this</h2>
          {found.shlokas.map(({ item }, i) => i !== index && (
            <button key={item.id} className="row" onClick={() => (setIndex(i), scroller.current?.scrollTo(0, 0))}>
              <span className="row-text"><b>{item.title}</b><span>{item.source}</span></span>
            </button>
          ))}
        </>
      )}
      {found.songs.length > 0 && <><h2>Listen</h2>{found.songs.map((song) => <SongRow key={song.id} song={song} />)}</>}
      {found.products.length > 0 && <><h2>For your practice</h2>{found.products.map((item) => <ProductRow key={item.id} product={item} />)}</>}
      <button className="primary" onClick={onAgain}>Talk about something else</button>
    </Verse>
  );
}

const productAction = { shop: "View in shop", whatsapp: "Ask on WhatsApp", cart: "Add to cart" };
function ProductRow({ product }: { product: Product }) {
  const { kind, url } = product.action;
  return (
    <div className="row">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {product.imageUrl && <img src={product.imageUrl} alt="" width={56} height={56} />}
      <span className="row-text"><b>{product.name}</b><span>{product.description}{product.priceInr ? `, ₹${product.priceInr.toLocaleString("en-IN")}` : ""}</span></span>
      {kind !== "none" && url && <a className="pill" href={url} target="_blank" rel="noreferrer">{productAction[kind]}</a>}
    </div>
  );
}

function Helplines({ support }: { support: Support }) {
  return (
    <>
      <h2>You don't have to handle this alone</h2>
      <p>{support.message}</p>
      <div className="calls">
        {support.helplines.map(({ name, phone }) => (
          <a key={phone} href={`tel:${phone}`}><Icon name="phone" size={22} /><span><b>Call {phone}</b>{name}</span></a>
        ))}
      </div>
      <p className="quiet">These numbers are for India. Elsewhere, call your local emergency number.</p>
    </>
  );
}

function SupportPanel({ support, onComfort }: { support: Support; onComfort(shloka: Shloka): void }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => panel.current?.focus(), []);
  return (
    <div className="support" ref={panel} tabIndex={-1} role="alert">
      <Helplines support={support} />
      {support.comfort && <button className="plain wide" onClick={() => onComfort(support.comfort!)}>Sit with a calming verse</button>}
    </div>
  );
}

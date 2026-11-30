"use client";

import { useRef, useState, type FormEvent, type SyntheticEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { track } from "@/lib/analytics";
import { canPausePlayback, readPlaybackState, type PlaybackState } from "@/lib/playback-state";
import type { DemoKind } from "./demos";
import landing from "./landing.module.css";
import styles from "./listen.module.css";

type Demo = { src: string; chorus: string[] };

type Props = {
  name: string;
  demos: Record<DemoKind, Demo>;
  initialKind: DemoKind;
  returning: boolean;
};

const KINDS: DemoKind[] = ["cuna", "edu", "jugar"];
const THEME_BY_KIND = { cuna: "lullaby", edu: "educational", jugar: "fun" } as const;

const BARS = [8, 14, 22, 16, 28, 18, 12, 24, 32, 20, 14, 26, 34, 22, 13, 18, 30, 17, 10, 21, 28, 16, 12, 20, 25, 14, 9, 17, 23, 13, 19, 27];

function fmt(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/**
 * Ad landing: one big player first (browsers don't allow autoplay with sound,
 * so playing is a single tap), then the baby's name goes straight to /create.
 */
export default function ListenStage({ name, demos, initialKind, returning }: Props) {
  const t = useTranslations("listen");
  const tw = useTranslations("newWeb");
  const tp = useTranslations("player");
  const common = useTranslations("common");
  const router = useRouter();
  const audio = useRef<HTMLAudioElement>(null);
  const played = useRef(new Set<DemoKind>());

  const [kind, setKind] = useState<DemoKind>(initialKind);
  const [playback, setPlayback] = useState<PlaybackState>("paused");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [babyName, setBabyName] = useState("");
  const canPause = canPausePlayback(playback);
  const progress = duration ? time / duration : 0;

  const titles = { cuna: tw("demoCuna"), edu: tw("demoEdu"), jugar: tw("demoJugar") };
  const chips = { cuna: t("chipCuna"), edu: t("chipEdu"), jugar: t("chipJugar") };

  function play(next: DemoKind) {
    const a = audio.current;
    if (!a) return;
    if (a.error) a.load();
    // play() runs inside the tap handler so iOS and in-app browsers allow sound
    void a.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setPlayback("error");
    });
    if (!played.current.has(next)) {
      played.current.add(next);
      track("demo_play", { demo: next, page: "listen" });
    }
  }

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) play(kind);
    else a.pause();
  }

  function choose(next: DemoKind) {
    const a = audio.current;
    if (!a || next === kind) return toggle();
    a.src = demos[next].src;
    setKind(next);
    setTime(0);
    setDuration(0);
    play(next);
  }

  function sync(event: SyntheticEvent<HTMLAudioElement>) {
    setPlayback(readPlaybackState(event.currentTarget));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = babyName.trim().slice(0, 100);
    track("start_create", { demo: kind, page: "listen" });
    router.push({
      pathname: "/create",
      query: clean ? { name: clean, theme: THEME_BY_KIND[kind] } : { theme: THEME_BY_KIND[kind] },
    });
  }

  const nameRe = new RegExp(`(${name}\\w*)`);
  const typed = babyName.trim();
  const cta = typed
    ? t(returning ? "formCtaNamedReturning" : "formCtaNamed", { name: typed })
    : t(returning ? "formCtaReturning" : "formCta");

  return (
    <>
      <div className={styles.stage}>
        <div className={styles.chips} role="group" aria-label={t("kindsLabel")}>
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === kind}
              className={k === kind ? `${styles.chip} ${styles.chipOn}` : styles.chip}
              onClick={() => choose(k)}
            >
              {chips[k]}
            </button>
          ))}
        </div>

        <div className={styles.card}>
          <audio
            ref={audio}
            src={demos[initialKind].src}
            preload="metadata"
            onPlay={sync}
            onPlaying={sync}
            onWaiting={sync}
            onPause={sync}
            onEnded={sync}
            onError={sync}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          />
          <button
            type="button"
            className={`${styles.bigPlay} ${canPause ? "" : styles.bigPlayIdle}`}
            onClick={toggle}
            aria-label={`${canPause ? tw("pause") : tw("play")}: ${titles[kind]}`}
          >
            {canPause ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
            )}
          </button>
          <div className={styles.cardBody}>
            <span className={landing.playerEyebrow}>{playback === "paused" && !time ? t("tapHint") : tw("playerNow")}</span>
            <span className={styles.cardTitle}>{titles[kind]}</span>
            <div className={styles.wave} aria-hidden="true">
              {BARS.map((h, i) => (
                <span key={i} style={{ height: `${h}px` }} className={i / BARS.length < progress ? styles.barOn : undefined} />
              ))}
            </div>
            <span className={landing.playerTime}>
              {playback === "error" && <span role="alert">{tp("playbackError")}</span>}
              {playback === "loading" && common("loading")}
              {(playback === "paused" || playback === "playing") && (duration ? `${fmt(time)} / ${fmt(duration)}` : " ")}
            </span>
          </div>
        </div>

        <p className={styles.lyrics}>
          <span className={landing.lyricsLabel}>{tw("lyricsLabel")}</span>
          {demos[kind].chorus.map((line) => (
            <span key={line} className={styles.lyricLine}>
              {line.split(nameRe).map((part, i) => (part.startsWith(name) ? <mark key={i}>{part}</mark> : part))}
            </span>
          ))}
        </p>
      </div>

      <form className={styles.form} onSubmit={submit}>
        <label htmlFor="baby-name" className={styles.formTitle}>{t("formTitle")}</label>
        <div className={styles.formRow}>
          <input
            id="baby-name"
            type="text"
            value={babyName}
            maxLength={100}
            autoComplete="off"
            enterKeyHint="go"
            aria-label={t("formLabel")}
            placeholder={t("formPlaceholder")}
            onChange={(e) => setBabyName(e.target.value)}
            className={styles.input}
          />
          <button id="listen-cta" type="submit" className={`${landing.primary} ${styles.submit}`}>
            {cta}
          </button>
        </div>
        <p className={landing.note}>{t(returning ? "formNoteReturning" : "formNote")}</p>
      </form>
    </>
  );
}

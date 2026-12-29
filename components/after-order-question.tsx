"use client";

import { useEffect, useState } from "react";
import { AFTER_ORDER_QUESTION } from "@/lib/feedback-format";
import { ThumbIcon } from "./icons";
import { sendFeedback, trackErrors } from "./feedback-client";

const SEEN_KEY = "architipy_after_order_question";

/** Jedna otázka po odeslání poptávky: palec + nepovinná věta. Nejvýš jednou za návštěvu, jde zavřít. */
export function AfterOrderQuestion() {
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState<"nahoru" | "dolu" | null>(null);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    trackErrors();
    if (sessionStorage.getItem(SEEN_KEY)) return;
    sessionStorage.setItem(SEEN_KEY, "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage je jen v prohlížeči
    setVisible(true);
  }, []);

  if (!visible) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating && !message.trim()) return;
    try {
      await sendFeedback({ kind: "otazka", rating: rating ?? undefined, message });
    } catch {
      // happy path: nepovinná otázka nesmí obtěžovat chybou
    }
    setSent(true);
  }

  return (
    <div className="card relative mx-auto mt-12 max-w-md p-5 text-left">
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute top-1 right-1 size-11 text-muted hover:text-accent"
        aria-label="Zavřít"
      >
        ✕
      </button>
      {sent ? (
        <p className="text-sm">Díky za odpověď, hodně nám pomůže.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <p className="font-semibold">{AFTER_ORDER_QUESTION}</p>
          <p className="text-sm text-muted">Jak snadné bylo poptávku odeslat?</p>
          <div className="flex gap-2">
            {(["nahoru", "dolu"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRating(r)}
                aria-pressed={rating === r}
                className={`inline-flex min-h-11 items-center border border-ink px-5 ${rating === r ? "bg-ink text-white" : "bg-white hover:bg-band"}`}
              >
                <ThumbIcon rating={r} />
              </button>
            ))}
          </div>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Jedna věta (nepovinné)"
            className="input text-sm"
          />
          <button className="btn">Odeslat</button>
        </form>
      )}
    </div>
  );
}

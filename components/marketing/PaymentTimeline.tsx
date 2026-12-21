"use client";

import { useState } from "react";
import { PAYMENT_MILESTONES, milestonePayments } from "@/content/process";

export function PaymentTimeline({ currency }: { currency: "USD" | "ETB" }) {
  const [input, setInput] = useState(currency === "ETB" ? "100000" : "5000");
  const [index, setIndex] = useState(0);
  const cents = milestonePayments(input);
  const valid = cents !== null;
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    // When a payment includes cents, line up all three amounts to the cent.
    minimumFractionDigits: cents?.some((payment) => payment % 100) ? 2 : 0,
    maximumFractionDigits: 2,
  });
  const selected = PAYMENT_MILESTONES[index];

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
      <div>
        <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          Pay in three milestones
        </h2>
        <p className="mt-4 max-w-md text-pretty leading-7 text-ink-muted">
          The first call is free. Our usual split is 30%, 40% and 30%. Try a
          project total to see when each payment falls due.
        </p>
        <label
          htmlFor="project-example"
          className="mt-7 block text-sm font-semibold"
        >
          Example project total
        </label>
        <div className="mt-2 flex max-w-sm items-center gap-3 rounded-2xl border border-line-strong bg-surface px-5 focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-brand">
          <span id="total-currency" className="font-medium text-brand">
            {currency}
          </span>
          <input
            id="project-example"
            aria-describedby="total-currency total-hint"
            name="exampleTotal"
            inputMode="decimal"
            autoComplete="off"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={!valid}
            className="h-14 w-full min-w-0 bg-transparent text-xl font-semibold tabular-nums"
          />
        </div>
        <p
          id="total-hint"
          aria-live="polite"
          className="mt-3 max-w-sm text-sm text-ink-muted"
        >
          {valid
            ? "This is an illustration. Your signed agreement sets the actual amounts and dates."
            : "Enter a positive total with up to 10 digits and two decimal places, such as 5,000.50."}
        </p>
      </div>
      <div>
        <div
          className="relative mx-auto mb-7 grid aspect-square w-48 place-items-center sm:w-56"
          aria-hidden
        >
          <div className="absolute inset-0 rounded-full bg-panel-strong" />
          <div
            className="absolute inset-0 rounded-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
            style={{ transform: `rotate(${[0, -126, -252][index]}deg)` }}
          >
            {PAYMENT_MILESTONES.map((m, i) => (
              <div
                key={m.label}
                className="absolute inset-0 rounded-full transition-opacity duration-500"
                style={{
                  opacity: i === index ? 1 : i === 1 ? 0.5 : 0.29,
                  background: `conic-gradient(from -54deg, transparent ${[0, 30, 70][i]}%, var(--brand) ${[0, 30, 70][i]}% ${[29, 69, 99][i]}%, transparent ${[29, 69, 99][i]}%)`,
                  maskImage:
                    "radial-gradient(closest-side, transparent 76%, black 77% 99%, transparent)",
                }}
              />
            ))}
          </div>
          <div className="absolute inset-[13%] grid place-content-center rounded-full bg-deep text-center">
            <strong
              key={index}
              className="ph-rise font-display text-4xl font-semibold tabular-nums sm:text-5xl"
            >
              {selected.percent}%
            </strong>
            <span className="mt-1 text-sm text-ink-muted">
              {selected.label}
            </span>
          </div>
        </div>
        <div className="space-y-2" role="group" aria-label="Payment milestones">
          {PAYMENT_MILESTONES.map((m, i) => (
            <button
              key={m.label}
              type="button"
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
              className="flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-1 rounded-2xl border border-transparent p-4 text-left hover:bg-panel aria-pressed:border-line-strong aria-pressed:bg-surface"
            >
              <span className="font-semibold">
                <span className="mr-2 text-brand tabular-nums">
                  {m.percent}%
                </span>
                {m.label}
              </span>
              <strong className="font-medium tabular-nums">
                {valid ? amount.format(cents[i] / 100) : ""}
              </strong>
              <span className="basis-full text-sm leading-relaxed text-ink-muted">
                {m.unlocks}
              </span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          {valid &&
            cents
              .map(
                (n, i) =>
                  PAYMENT_MILESTONES[i].label + " " + amount.format(n / 100),
              )
              .join(", ")}
        </p>
      </div>
    </div>
  );
}

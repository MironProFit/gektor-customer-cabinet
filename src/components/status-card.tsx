"use client";

import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  FileText,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import {
  PROCESSING_META,
  PROCESSING_STEPS,
  type ProcessingStatus,
  type StatusTone,
} from "@/lib/order-status";
import { StatusPill, TONE_STYLES } from "@/components/status-pill";

interface StatusCardProps {
  status: ProcessingStatus;
  onConfirm?: () => void;
  onExclude?: () => void;
}

function StepIcon({
  state,
  tone,
  index,
}: {
  state: "done" | "current" | "future";
  tone: StatusTone;
  index: number;
}) {
  if (state === "done") {
    return (
      <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-solid text-white shadow-[0_6px_14px_-8px_rgba(14,111,92,0.8)]">
        <Check className="h-4 w-4" strokeWidth={2.5} />
      </span>
    );
  }
  if (state === "current") {
    const styles = TONE_STYLES[tone];
    return (
      <span
        className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-paper text-white shadow-[0_6px_14px_-8px_rgba(14,111,92,0.7)] ring-4 ring-step-ring ${styles.bar}`}
      >
        {tone === "amber" ? (
          <AlertTriangle className="h-4 w-4" />
        ) : tone === "sky" ? (
          <FileText className="h-4 w-4" />
        ) : (
          <LoaderCircle className="h-4 w-4 animate-spin [animation-duration:2.4s]" />
        )}
      </span>
    );
  }
  return (
    <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong bg-paper text-[11px] font-extrabold text-muted">
      {index + 1}
    </span>
  );
}

export default function StatusCard({
  status,
  onConfirm,
  onExclude,
}: StatusCardProps) {
  const meta = PROCESSING_META[status];
  const tone = TONE_STYLES[meta.tone];
  const current = meta.stepIndex;

  const stepState = (index: number): "done" | "current" | "future" => {
    if (index < current) return "done";
    if (index === current) return "current";
    return "future";
  };

  return (
    <section
      className="relative overflow-hidden rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-7"
      aria-labelledby="status-card-title"
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl ${tone.soft}`}
      />

      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
              Статус обработки заявки
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-muted">
                {meta.eyebrow}
              </span>
              <span className="h-1 w-1 rounded-full bg-line-strong" />
              <span className="text-[11px] font-semibold text-muted">
                Этап {current + 1} из {PROCESSING_STEPS.length}
              </span>
            </div>
          </div>
          <StatusPill tone={meta.tone} pulse={meta.tone !== "slate"}>
            {meta.label}
          </StatusPill>
        </div>

        <h2
          id="status-card-title"
          className="mt-4 max-w-2xl text-[28px] font-extrabold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[36px]"
        >
          {meta.label}
        </h2>
        <p className="mt-3 max-w-[640px] text-sm leading-relaxed text-ink-soft sm:text-[15px]">
          {meta.description}
        </p>

        <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-stretch">
          <div className="flex gap-3 rounded-2xl border border-line bg-surface-muted p-3.5 sm:p-4">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-paper text-brand ring-1 ring-line">
              <ArrowRight className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted">
                Что будет дальше
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                {meta.next}
              </p>
            </div>
          </div>

          {meta.actionRequired ? (
            <div className="flex min-w-[240px] flex-col justify-between gap-3 rounded-2xl border border-amber-line bg-amber-soft p-4">
              <div className="flex gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                <div>
                  <div className="text-xs font-extrabold text-amber">
                    Требуется ваше действие
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-amber-ink">
                    {meta.actionHint}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onConfirm}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-solid px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-amber-solid-hover active:scale-[0.99]"
                >
                  {meta.actionLabel}
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
                {meta.actionExcludeLabel && onExclude && (
                  <button
                    type="button"
                    onClick={onExclude}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-line bg-paper px-4 py-2.5 text-xs font-extrabold text-amber-ink transition hover:bg-amber-soft active:scale-[0.99]"
                  >
                    {meta.actionExcludeLabel}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-brand-line bg-brand-soft px-4 py-3 text-[12px] font-semibold text-brand">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              От вас пока ничего не требуется
            </div>
          )}
        </div>

        <div className="mt-7 border-t border-line pt-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
              Этапы обработки
            </div>
            <div className="hidden items-center gap-1.5 text-[11px] font-medium text-muted sm:flex">
              <Clock className="h-3.5 w-3.5" />
              Оплата учитывается отдельно
            </div>
          </div>

          {/* Desktop timeline */}
          <ol className="hidden sm:grid sm:grid-cols-4">
            {PROCESSING_STEPS.map((step, index) => {
              const state = stepState(index);
              const nextState = stepState(index + 1);
              const lineDone = nextState === "done" || nextState === "current";
              return (
                <li key={step.key} className="min-w-0">
                  <div className="flex items-center">
                    <StepIcon state={state} tone={meta.tone} index={index} />
                    {index < PROCESSING_STEPS.length - 1 && (
                      <span
                        className={`ml-2 mr-2 h-[2px] flex-1 rounded-full ${
                          lineDone ? "bg-brand/50" : "bg-line"
                        }`}
                      />
                    )}
                  </div>
                  <div className="mt-2.5 pr-2">
                    <div
                      className={`text-[12px] font-bold leading-tight ${
                        state === "future" ? "text-muted" : "text-ink"
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="mt-0.5 text-[10px] leading-snug text-muted">
                      {step.caption}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Mobile timeline */}
          <ol className="space-y-0 sm:hidden">
            {PROCESSING_STEPS.map((step, index) => {
              const state = stepState(index);
              return (
                <li key={step.key} className="relative flex gap-3 pb-4 last:pb-0">
                  {index < PROCESSING_STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className={`absolute left-[17px] top-9 h-[calc(100%-28px)] w-[2px] rounded-full ${
                        stepState(index + 1) === "future"
                          ? "bg-line"
                          : "bg-brand/45"
                      }`}
                    />
                  )}
                  <StepIcon
                    state={state}
                    tone={meta.tone}
                    index={index}
                  />
                  <div className="pt-1.5">
                    <div
                      className={`text-xs font-bold ${
                        state === "future" ? "text-muted" : "text-ink"
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted">
                      {step.caption}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

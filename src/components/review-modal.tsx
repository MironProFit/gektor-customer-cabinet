"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Check, Star, X } from "lucide-react";

export interface ReviewData {
  rating: number;
  tags: string[];
  comment: string;
}

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (review: ReviewData) => void;
  initialReview?: ReviewData | null;
  orderNumber: string;
  positionsCount: number;
  totalLabel: string;
}

const RATING_LABELS = ["Плохо", "Так себе", "Нормально", "Хорошо", "Отлично"];

const TAG_OPTIONS = [
  "Быстрая доставка",
  "Хорошая упаковка",
  "Точный подбор",
  "Вежливый сервис",
];

export default function ReviewModal({
  open,
  onClose,
  onSubmit,
  initialReview = null,
  orderNumber,
  positionsCount,
  totalLabel,
}: ReviewModalProps) {
  const [rating, setRating] = useState(initialReview?.rating ?? 0);
  const [comment, setComment] = useState(initialReview?.comment ?? "");
  const [tags, setTags] = useState<string[]>(initialReview?.tags ?? []);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    setRating(initialReview?.rating ?? 0);
    setComment(initialReview?.comment ?? "");
    setTags(initialReview?.tags ?? []);
    previouslyFocused.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      const computedPaddingRight =
        parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      document.removeEventListener("keydown", handleKeyDown);
      const previous = previouslyFocused.current;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open, initialReview, onClose]);

  function toggleTag(tag: string) {
    setTags((previous) =>
      previous.includes(tag)
        ? previous.filter((item) => item !== tag)
        : [...previous, tag],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating === 0) return;
    onSubmit({ rating, tags, comment: comment.trim() });
  }

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="animate-modal-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        aria-describedby="review-modal-description"
        className="animate-modal-panel relative max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-t-[28px] border border-line bg-paper p-5 text-ink shadow-lift sm:rounded-[28px] sm:p-6"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно отзыва"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-muted transition hover:border-line-strong hover:bg-surface-hover hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3 pr-10">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-amber-line bg-amber-soft text-amber">
            <Star className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber">
              Отзыв о заказе
            </div>
            <h2
              id="review-modal-title"
              className="mt-0.5 text-xl font-extrabold tracking-[-0.035em] text-ink sm:text-[22px]"
            >
              Оцените заказ
            </h2>
            <p
              id="review-modal-description"
              className="mt-1 text-[12px] leading-relaxed text-muted"
            >
              Заказ № {orderNumber} · {positionsCount} позиций · {totalLabel}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <div
              id="review-modal-rating-label"
              className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted"
            >
              Ваша оценка
            </div>
            <div
              className="mt-2 flex flex-wrap items-center gap-2"
              role="radiogroup"
              aria-labelledby="review-modal-rating-label"
            >
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`Оценка ${value} из 5`}
                    onClick={() => setRating(value)}
                    className={`grid h-11 w-11 place-items-center rounded-xl border transition ${
                      value <= rating
                        ? "border-amber-line bg-amber-soft"
                        : "border-line bg-paper hover:border-amber-line hover:bg-amber-soft"
                    }`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        value <= rating
                          ? "fill-current text-amber"
                          : "text-muted/45"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-ink">
                {rating > 0
                  ? `${rating} из 5 · ${RATING_LABELS[rating - 1]}`
                  : "Выберите оценку"}
              </span>
            </div>
            {rating === 0 && (
              <p className="mt-2 text-[11px] font-medium text-muted">
                Поставьте оценку от 1 до 5, чтобы отправить отзыв.
              </p>
            )}
          </div>

          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Что понравилось?{" "}
              <span className="font-medium normal-case tracking-normal text-muted/80">
                (необязательно)
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TAG_OPTIONS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={`rounded-full border px-2.5 py-1.5 text-[10px] font-bold transition ${
                      active
                        ? "border-brand-line bg-brand-soft text-brand-ink"
                        : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              <span>
                Комментарий{" "}
                <span className="font-medium normal-case tracking-normal text-muted/80">
                  (необязательно)
                </span>
              </span>
              <span className="tabular-nums">{comment.length}/500</span>
            </span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Расскажите о заказе..."
              className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface-subtle px-3 py-2.5 text-xs font-medium text-ink outline-none transition placeholder:text-muted/70 focus:border-brand/40 focus:bg-paper focus:ring-4 focus:ring-brand/10"
            />
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-xl border border-line bg-paper px-4 py-3 text-xs font-bold text-ink-soft transition hover:border-line-strong hover:bg-surface-hover"
            >
              Позже
            </button>
            <button
              type="submit"
              disabled={rating === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-solid px-5 py-3 text-xs font-extrabold text-white shadow-[0_14px_28px_-18px_rgba(14,111,92,0.9)] transition hover:bg-brand-solid-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-brand-solid"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} />
              Готово
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

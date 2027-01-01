"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Star } from "lucide-react";

const RATING_LABELS = ["Плохо", "Так себе", "Нормально", "Хорошо", "Отлично"];

const TAG_OPTIONS = [
  "Быстрая доставка",
  "Хорошая упаковка",
  "Точный подбор",
  "Вежливый сервис",
];

export default function ReviewCard() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const toggleTag = (tag: string) => {
    setTags((previous) =>
      previous.includes(tag)
        ? previous.filter((item) => item !== tag)
        : [...previous, tag],
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating > 0) setSubmitted(true);
  };

  if (submitted) {
    return (
      <section
        id="review"
        className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
        aria-labelledby="review-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-brand-line bg-brand-soft text-brand">
              <Star className="h-4 w-4 fill-current" />
            </span>
            <div>
              <h2
                id="review-title"
                className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
              >
                Отзыв о заказе
              </h2>
              <div className="mt-0.5 text-xs font-bold text-ink">
                Спасибо за отзыв!
              </div>
            </div>
          </div>
          <span className="rounded-full border border-brand-line bg-brand-soft px-2.5 py-1 text-[10px] font-extrabold text-brand">
            Отправлен
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-brand-line bg-brand-soft p-4">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <p className="text-[11px] leading-relaxed text-brand-ink">
              Мы получили вашу оценку и пожелания — это помогает улучшать
              сервис.
            </p>
          </div>
          <div
            className="mt-3 flex items-center gap-1"
            aria-label={`Оценка ${rating} из 5`}
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <Star
                key={value}
                className={`h-4 w-4 ${
                  value <= rating
                    ? "fill-current text-amber"
                    : "text-muted/35"
                }`}
              />
            ))}
            <span className="ml-1.5 text-[11px] font-bold text-ink">
              {rating} из 5 · {RATING_LABELS[rating - 1]}
            </span>
          </div>
          {comment.trim() && (
            <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
              «{comment.trim()}»
            </p>
          )}
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-brand-line bg-paper px-2 py-0.5 text-[9px] font-bold text-brand-ink"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-3 text-[11px] font-bold text-brand hover:underline"
          >
            Изменить отзыв
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="review"
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="review-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-line bg-amber-soft text-amber">
            <Star className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="review-title"
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
            >
              Отзыв о заказе
            </h2>
            <div className="mt-0.5 text-xs font-bold text-ink">
              Оцените покупку
            </div>
          </div>
        </div>
        <span className="rounded-full border border-amber-line bg-amber-soft px-2.5 py-1 text-[10px] font-extrabold text-amber">
          После получения
        </span>
      </div>

      <p className="mt-3.5 text-[12px] leading-relaxed text-ink-soft">
        Заказ получен. Поделитесь впечатлением — поставьте оценку, отметьте
        сильные стороны и при желании оставьте комментарий.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <div
            id="review-rating-label"
            className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted"
          >
            Оценка
          </div>
          <div
            className="mt-1.5 flex flex-wrap items-center gap-1"
            role="radiogroup"
            aria-labelledby="review-rating-label"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`Оценка ${value} из 5`}
                onClick={() => setRating(value)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-transparent transition hover:bg-amber-soft"
              >
                <Star
                  className={`h-5 w-5 ${
                    value <= rating
                      ? "fill-current text-amber"
                      : "text-muted/45"
                  }`}
                />
              </button>
            ))}
            <span className="ml-1.5 text-[11px] font-bold text-muted">
              {rating > 0 ? RATING_LABELS[rating - 1] : "Выберите оценку"}
            </span>
          </div>
        </div>

        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Что понравилось?
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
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
          <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Комментарий
          </span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Расскажите о заказе..."
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-surface-subtle px-3 py-2.5 text-xs font-medium text-ink outline-none transition placeholder:text-muted/70 focus:border-brand/40 focus:bg-paper focus:ring-4 focus:ring-brand/10"
          />
        </label>

        <button
          type="submit"
          disabled={rating === 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-solid px-4 py-3 text-xs font-extrabold text-white shadow-[0_14px_28px_-18px_rgba(14,111,92,0.9)] transition hover:bg-brand-solid-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-brand-solid"
        >
          <Star className="h-4 w-4" />
          Отправить отзыв
        </button>
      </form>
    </section>
  );
}

import { ShieldCheck } from "lucide-react";
import { ORDER } from "@/lib/order-data";
import ThemeToggle from "@/components/ThemeToggle";

export default function PortalHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-brand-solid text-white shadow-[0_8px_20px_-8px_rgba(14,111,92,0.7)]">
            <span className="text-[18px] font-extrabold leading-none tracking-[-0.04em]">
              Г
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-canvas bg-live" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-extrabold tracking-[-0.03em] text-ink">
                Гектор
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-brand sm:text-[10px] sm:tracking-[0.12em]">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span className="sm:hidden">Кабинет</span>
                <span className="hidden sm:inline">Кабинет покупателя</span>
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-muted sm:block">
              Закупки и заявки в одном окне
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] font-semibold text-muted md:inline-flex">
            Учебный прототип
          </span>
          <ThemeToggle />
          <div className="flex items-center gap-2.5 rounded-full border border-line bg-paper py-1 pl-1 pr-2 sm:pr-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[11px] font-extrabold text-canvas">
              УП
            </span>
            <span className="hidden max-w-[170px] truncate text-xs font-bold text-ink sm:block">
              {ORDER.payer.name}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

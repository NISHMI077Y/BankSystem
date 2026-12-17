import {
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SummaryCardData, TrendTone } from "@/types/dashboard.types";

const CARD_ICONS: Record<string, LucideIcon> = {
  "total-balance": Wallet,
  "monthly-income": TrendingUp,
  "monthly-expenses": TrendingDown,
  "total-savings": PiggyBank,
};

const TONE_ICON: Record<TrendTone, LucideIcon> = {
  positive: TrendingUp,
  negative: TrendingDown,
  neutral: TrendingUp,
};

const TONE_BADGE: Record<TrendTone, string> = {
  positive: "bg-success/10 text-success",
  negative: "bg-destructive/10 text-destructive",
  neutral: "bg-secondary text-secondary-foreground",
};

const TONE_TEXT: Record<TrendTone, string> = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground",
};

function SummaryCard({ card }: { card: SummaryCardData }) {
  const Icon = CARD_ICONS[card.id] ?? Wallet;
  const TrendIcon = TONE_ICON[card.tone];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">
            {card.label}
          </p>
          <p className="mt-2 truncate text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
            {card.value}
          </p>
          <p
            className={cn(
              "mt-2 flex items-center gap-1 text-xs font-medium",
              TONE_TEXT[card.tone],
            )}
          >
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {card.changeLabel}
          </p>
        </div>
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
            TONE_BADGE[card.tone],
          )}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}

/** Four KPI summary cards across the top of the dashboard. */
export function SummaryCards({ cards }: { cards: SummaryCardData[] }) {
  return (
    <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <SummaryCard key={card.id} card={card} />
      ))}
    </section>
  );
}

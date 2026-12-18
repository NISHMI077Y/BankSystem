import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface AccountPageHeaderProps {
  title: string;
  description?: string;
  /** Right-aligned actions (buttons, badges). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Page header for account screens: back link to My Accounts, title,
 * description and optional actions.
 */
export function AccountPageHeader({
  title,
  description,
  actions,
  className,
}: AccountPageHeaderProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <Link
        to="/accounts"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        My Accounts
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

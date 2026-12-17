import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

/**
 * Clearly marked placeholder for dashboard modules that will be built in
 * later tasks. Navigation works — the content is intentionally pending.
 */
export default function PlaceholderPage({
  title,
  description,
  icon: Icon,
}: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <Card className="w-full max-w-lg px-8 py-10 text-center">
        <span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100"
          aria-hidden="true"
        >
          <Icon className="h-7 w-7" />
        </span>

        <div className="mt-5 flex justify-center">
          <Badge variant="secondary">Coming soon</Badge>
        </div>

        <h1 className="mt-4 text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <p className="mt-4 text-xs text-muted-foreground">
          This module is on the roadmap and will be implemented in a future
          task. No data is shown here yet.
        </p>

        <Button asChild className="mt-6">
          <Link to="/dashboard">
            <ArrowLeft aria-hidden="true" />
            Back to Overview
          </Link>
        </Button>
      </Card>
    </div>
  );
}

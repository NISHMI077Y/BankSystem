import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import {
  FilterSegment,
  type FilterOption,
} from "@/components/FilterSegment";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { fetchBeneficiaries } from "@/services/beneficiary.service";
import type {
  BeneficiaryScopeFilter,
  BeneficiaryStatusFilter,
} from "@/types/beneficiary.types";

const SCOPE_OPTIONS: FilterOption<BeneficiaryScopeFilter>[] = [
  { value: "all", label: "All" },
  { value: "internal", label: "Internal" },
  { value: "external", label: "External" },
];

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading beneficiaries" className="space-y-4">
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-20" />
      ))}
    </div>
  );
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Beneficiaries list — /beneficiaries */
export default function BeneficiariesListPage() {
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] =
    useState<BeneficiaryScopeFilter>("all");
  const [statusFilter, setStatusFilter] =
    useState<BeneficiaryStatusFilter>("all");

  const beneficiariesQuery = useQuery({
    queryKey: ["beneficiaries", "list"],
    queryFn: fetchBeneficiaries,
    retry: false,
    staleTime: 15_000,
  });

  const filtered = useMemo(() => {
    const items = beneficiariesQuery.data ?? [];
    const needle = search.trim().toLowerCase();
    return items.filter((beneficiary) => {
      const matchesSearch =
        needle.length === 0 ||
        beneficiary.name.toLowerCase().includes(needle) ||
        beneficiary.bankName.toLowerCase().includes(needle) ||
        beneficiary.maskedAccount.toLowerCase().includes(needle);
      const matchesScope =
        scopeFilter === "all" || beneficiary.scope === scopeFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "verified"
          ? beneficiary.verified
          : !beneficiary.verified);
      return matchesSearch && matchesScope && matchesStatus;
    });
  }, [beneficiariesQuery.data, search, scopeFilter, statusFilter]);

  const hasActiveFilters =
    search.trim().length > 0 || scopeFilter !== "all" || statusFilter !== "all";

  function clearFilters() {
    setSearch("");
    setScopeFilter("all");
    setStatusFilter("all");
  }

  if (beneficiariesQuery.isPending) return <ListSkeleton />;

  if (beneficiariesQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load beneficiaries"
        message={
          beneficiariesQuery.error instanceof Error
            ? beneficiariesQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void beneficiariesQuery.refetch()}
        retrying={beneficiariesQuery.isFetching}
      />
    );
  }

  const total = beneficiariesQuery.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Beneficiaries"
        description="Saved payees for simulated transfers — managing them never contacts a real bank."
        badge={<Badge variant="navy">Simulated</Badge>}
        actions={
          <Button asChild>
            <Link to="/beneficiaries/new">
              <Plus aria-hidden="true" />
              Add beneficiary
            </Link>
          </Button>
        }
      />

      {/* Search + filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search beneficiaries"
            placeholder="Search by name, bank or account"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <FilterSegment
          ariaLabel="Filter by scope"
          value={scopeFilter}
          options={SCOPE_OPTIONS}
          onChange={setScopeFilter}
        />
        <NativeSelect
          aria-label="Filter by verification status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as BeneficiaryStatusFilter)
          }
          className="w-full lg:w-44"
        >
          <option value="all">Any status</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
        </NativeSelect>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" role="status">
            {filtered.length} of {total} beneficiaries
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      )}

      {total === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={UserPlus}
              title="No beneficiaries yet"
              description="Add a saved payee to send simulated transfers faster."
              action={
                <Button asChild>
                  <Link to="/beneficiaries/new">Add beneficiary</Link>
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Search}
              title="No beneficiaries match"
              description="Try a different search term or clear the filters."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {filtered.map((beneficiary) => (
            <li key={beneficiary.id}>
              <Link
                to={`/beneficiaries/${beneficiary.id}`}
                className="flex items-center justify-between gap-4 rounded-lg border border-border/70 bg-card p-4 shadow-xs transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-white"
                  >
                    {initialsOf(beneficiary.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {beneficiary.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {beneficiary.bankName} · {beneficiary.maskedAccount} ·
                      saved {formatDate(beneficiary.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="secondary">
                    {beneficiary.scope === "internal"
                      ? "Internal"
                      : "External"}
                  </Badge>
                  <Badge
                    variant={beneficiary.verified ? "success" : "warning"}
                  >
                    {beneficiary.verified ? "Verified" : "Pending"}
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

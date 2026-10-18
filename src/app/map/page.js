"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIES, deleteReport, getHeatmap, getReports, label, setStatus } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import ReportForm from "@/components/ReportForm";
import ReportList from "@/components/ReportList";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const HeatMap = dynamic(() => import("@/components/HeatMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center text-sm text-muted-foreground">
      Loading map…
    </div>
  ),
});

const WINDOWS = [
  ["", "All time"],
  ["24", "Last 24 hours"],
  ["168", "Last 7 days"],
  ["720", "Last 30 days"],
];

export default function MapPage() {
  const { data: session, isPending: sessionPending } = useSession();
  const [filters, setFilters] = useState({ category: "", sinceHours: "", includeResolved: false });
  const [tab, setTab] = useState("reports");
  const [heat, setHeat] = useState(null);
  const [reports, setReports] = useState([]);
  const [pick, setPick] = useState(null);
  const [picking, setPicking] = useState(false);
  const [focus, setFocus] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [h, r] = await Promise.all([getHeatmap(filters), getReports(filters)]);
      setHeat(h);
      setReports(r.items);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [filters]);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const visible = useMemo(() => {
    const since = filters.sinceHours ? Date.now() - Number(filters.sinceHours) * 3600e3 : 0;
    return reports.filter(
      (r) =>
        (filters.includeResolved || r.status !== "resolved") &&
        new Date(r.createdAt).getTime() >= since,
    );
  }, [reports, filters]);

  const changeStatus = async (id, status) => {
    try {
      await setStatus(id, status);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const removeReport = async (id) => {
    try {
      await deleteReport(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const openTab = (t) => {
    setTab(t);
    setPicking(t === "new" && !!session && !pick);
  };

  const onPick = (p) => {
    setPick(p);
    setPicking(false);
  };

  return (
    <main className="grid min-h-0 flex-1 grid-cols-[360px_1fr] overflow-hidden bg-background text-foreground">
      <aside className="flex min-h-0 flex-col overflow-hidden border-r border-border bg-card">
        <header className="grid gap-1 border-b border-border p-4">
          <h1 className="font-heading text-lg font-semibold tracking-tight">Live map</h1>
          <p className="text-sm text-muted-foreground">
            {heat ? `${heat.metadata.count} reports on the map` : "Loading reports…"}
          </p>
        </header>

        <section aria-label="Filters" className="grid gap-4 border-b border-border p-4">
          <div className="grid gap-2">
            <Label htmlFor="filter-category">Category</Label>
            <Select
              value={filters.category || "all"}
              onValueChange={(value) =>
                setFilters((f) => ({ ...f, category: value === "all" ? "" : value }))
              }
            >
              <SelectTrigger id="filter-category" className="w-full">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {label(c)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="filter-period">Period</Label>
            <Select
              value={filters.sinceHours || "all"}
              onValueChange={(value) =>
                setFilters((f) => ({ ...f, sinceHours: value === "all" ? "" : value }))
              }
            >
              <SelectTrigger id="filter-period" className="w-full">
                <SelectValue placeholder="All time" />
              </SelectTrigger>
              <SelectContent>
                {WINDOWS.map(([value, text]) => (
                  <SelectItem key={value || "all"} value={value || "all"}>
                    {text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Label className="w-fit">
            <Checkbox
              checked={filters.includeResolved}
              onCheckedChange={(checked) =>
                setFilters((f) => ({ ...f, includeResolved: checked === true }))
              }
            />
            Include resolved reports
          </Label>
        </section>

        {error && (
          <Alert variant="destructive" className="mx-4 mt-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={tab} onValueChange={openTab} className="flex min-h-0 flex-1 flex-col gap-0">
          <div className="px-4 pt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="new">New report</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="reports" className="min-h-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4">
                <ReportList
                  reports={visible}
                  onFocus={setFocus}
                  onStatus={changeStatus}
                  onDelete={removeReport}
                  isAdmin={session?.user?.role === "admin"}
                />
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="new" className="min-h-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4">
                {sessionPending ? (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Checking your session…
                  </div>
                ) : session ? (
                  <ReportForm
                    pick={pick}
                    picking={picking}
                    setPicking={setPicking}
                    onPick={onPick}
                    onCreated={() => {
                      setPick(null);
                      setPicking(false);
                      setTab("reports");
                      load();
                    }}
                  />
                ) : (
                  <div className="grid gap-4 rounded-lg border border-dashed border-border p-6 text-center">
                    <div className="grid gap-1">
                      <p className="text-sm font-medium">Sign in to create reports</p>
                      <p className="text-sm text-muted-foreground">
                        You need an account to submit a report on the map.
                      </p>
                    </div>
                    <Button
                      render={<Link href="/sign-in" />}
                      nativeButton={false}
                      className="mx-auto w-fit"
                    >
                      Sign in or create an account
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </aside>

      <section className="relative min-w-0">
        <HeatMap data={heat} pick={pick} picking={picking} focus={focus} onPick={onPick} />
        {picking && (
          <div className="pointer-events-none absolute inset-x-0 top-4 mx-auto w-fit rounded-full bg-card px-3 py-1.5 text-sm text-foreground shadow-md ring-1 ring-foreground/10">
            Click the map to set the location
          </div>
        )}
        <div className="absolute bottom-4 left-4 rounded-lg bg-card/90 p-3 text-xs text-muted-foreground shadow-md ring-1 ring-foreground/10 backdrop-blur">
          Report density
          <div className="legend-bar mt-2" />
          <div className="mt-1 flex justify-between">
            <span>Fewer</span>
            <span>More</span>
          </div>
        </div>
      </section>
    </main>
  );
}

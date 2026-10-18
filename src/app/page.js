"use client";
import Link from "next/link";
import { BarChart3, MapPin, ShieldCheck } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  {
    icon: MapPin,
    title: "Drop a pin",
    body: "Pick a spot on the map or use your current location, then describe the problem in a sentence or two.",
  },
  {
    icon: BarChart3,
    title: "Live heatmap",
    body: "Report density refreshes every 30 seconds, so emerging hotspots are obvious at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Accounts & moderation",
    body: "Email sign-in keeps submissions accountable, and admins can remove reports that break the rules.",
  },
];

const STEPS = [
  "Sign up with your email.",
  "Open the map and set the location of the issue.",
  "Submit the report — it appears on the heatmap instantly.",
];

export default function HomePage() {
  const { data: session } = useSession();

  return (
    <main className="flex-1 bg-background text-foreground">
      <section className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-20 text-center">
        <Badge variant="secondary" className="mx-auto">
          Civic tech
        </Badge>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Report local issues. Watch them light up the map.
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground sm:text-lg">
          CivicPulse lets citizens flag potholes, floods, waste, and outages in seconds. Everything
          lands on a shared heatmap so problems get noticed before they grow.
        </p>
        <div className="mx-auto flex flex-wrap items-center justify-center gap-3">
          <Button render={<Link href="/map" />} nativeButton={false} size="lg">
            Open the map
          </Button>
          {!session && (
            <Button
              render={<Link href="/sign-in" />}
              nativeButton={false}
              variant="outline"
              size="lg"
            >
              Create an account
            </Button>
          )}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-5xl gap-4 px-4 pb-20 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <Card key={title}>
            <CardHeader>
              <div className="grid size-8 place-items-center rounded-lg bg-muted text-foreground">
                <Icon className="size-4" />
              </div>
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">{body}</CardContent>
          </Card>
        ))}
      </section>

      <section className="border-t border-border bg-card/50">
        <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-16 sm:grid-cols-[1fr_1.5fr]">
          <h2 className="font-heading text-2xl font-semibold tracking-tight">How it works</h2>
          <ol className="grid gap-3 text-muted-foreground">
            {STEPS.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

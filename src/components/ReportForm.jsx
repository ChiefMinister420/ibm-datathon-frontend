"use client";
import { useState } from "react";
import { CATEGORIES, createReport, label } from "../lib/api";
import { cn } from "../lib/utils";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";

export default function ReportForm({ pick, picking, setPicking, onPick, onCreated }) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("other");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const locate = () => {
    if (!navigator.geolocation)
      return setError("This browser does not support location. Pick a point on the map instead.");
    navigator.geolocation.getCurrentPosition(
      (p) => onPick({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }),
      () => setError("Location access was denied. Pick a point on the map instead."),
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await createReport({ text: text.trim(), category, ...pick });
      setText("");
      setCategory("other");
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const ready = pick && text.trim().length >= 5;

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid gap-2">
        <Label htmlFor="report-text">What is the problem?</Label>
        <Textarea
          id="report-text"
          value={text}
          maxLength={2000}
          placeholder="Water logging near the school gate, knee deep and rising"
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="report-category">Category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger id="report-category" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {label(c)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label>Location</Label>
        <div
          className={cn(
            "rounded-lg border border-dashed px-2.5 py-2 text-sm",
            pick
              ? "border-border font-mono text-foreground"
              : "border-border text-muted-foreground",
          )}
        >
          {pick ? `${pick.lat}, ${pick.lng}` : "Not set. Click the map or use your location."}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={picking ? "default" : "outline"}
            onClick={() => setPicking(!picking)}
          >
            {picking ? "Click the map…" : "Pick on map"}
          </Button>
          <Button type="button" variant="outline" onClick={locate}>
            Use my location
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={!ready || busy}>
        {busy ? "Submitting…" : "Submit report"}
      </Button>
    </form>
  );
}

"use client";
import { Trash2 } from "lucide-react";
import { STATUSES, age, label } from "../lib/api";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export default function ReportList({ reports, onFocus, onStatus, onDelete, isAdmin = false }) {
  if (!reports.length) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        No reports match these filters. Clear a filter or add a new report.
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {reports.map((r) => (
        <Card
          key={r.id}
          size="sm"
          className="cursor-pointer transition-shadow hover:ring-primary/40"
          onClick={() => onFocus({ ...r.location, n: Date.now() })}
        >
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{label(r.category)}</Badge>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">{age(r.createdAt)}</span>
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete report"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Delete this report?")) onDelete?.(r.id);
                    }}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3">
            <p className="text-sm">{r.text}</p>
            <Select value={r.status} onValueChange={(value) => onStatus(r.id, value)}>
              <SelectTrigger
                size="sm"
                aria-label="Report status"
                className="w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {label(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

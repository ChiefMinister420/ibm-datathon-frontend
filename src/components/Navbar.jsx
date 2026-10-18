"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import AuthButton from "./AuthButton";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/map", label: "Map" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-card/80 px-4 backdrop-blur">
      <nav className="flex items-center gap-1">
        <Link href="/" className="mr-2 font-heading text-base font-semibold tracking-tight">
          CivicPulse
        </Link>
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-muted",
              pathname === link.href ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <AuthButton />
    </header>
  );
}

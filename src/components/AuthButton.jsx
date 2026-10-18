"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export default function AuthButton() {
  const router = useRouter();
  const { data, isPending } = useSession();

  if (isPending) {
    return (
      <Button variant="ghost" size="sm" disabled>
        …
      </Button>
    );
  }

  if (!data) {
    return (
      <Button render={<Link href="/sign-in" />} nativeButton={false} size="sm">
        Sign in
      </Button>
    );
  }

  const role = data.user.role ?? "user";

  const signOut = async () => {
    await authClient.signOut();
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      <span
        className="hidden max-w-40 truncate text-sm text-muted-foreground sm:inline"
        title={data.user.email}
      >
        {data.user.email}
      </span>
      <Badge variant={role === "admin" ? "default" : "secondary"}>{role}</Badge>
      <Button variant="outline" size="sm" onClick={signOut}>
        Sign out
      </Button>
    </div>
  );
}

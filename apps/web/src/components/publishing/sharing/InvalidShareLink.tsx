import { Button } from "@recall/ui-web";
import Link from "next/link";

export function InvalidShareLink() {
  return (
    <main className="mx-auto mt-8 w-[calc(100%-2rem)] max-w-lg space-y-3 rounded-xl border bg-card p-5 shadow-sm sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Invalid share link</h1>
      <p>Ask the sender for a complete share link.</p>
      <Button asChild>
        <Link href="/">Open your workspace</Link>
      </Button>
    </main>
  );
}

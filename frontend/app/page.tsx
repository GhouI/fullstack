"use client";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";

export default function Home() {
  const { data: session, isPending } = useSession();

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      <main className="flex flex-col items-center gap-8 text-center">
        <h1 className="text-4xl font-bold text-black dark:text-white">
          Welcome to the Library
        </h1>

        {isPending ? (
          <div className="h-12" />
        ) : session ? (
          <Link
            href="/dashboard"
            className="rounded-full bg-foreground px-6 py-3 text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            Go to dashboard
          </Link>
        ) : (
          <Link
            href="/dashboard"
            className="rounded-full bg-foreground px-6 py-3 text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            Join Now
          </Link>
        )}
      </main>
    </div>
  );
}

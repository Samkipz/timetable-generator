import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-6 py-12">
      <div className="text-center">
        <h1 className="mb-4 text-3xl font-semibold">
          School Timetable Generator
        </h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">
          Start by creating or selecting a school.
        </p>
        <Link
          href="/schools"
          className="inline-block rounded-md bg-black px-4 py-2 text-sm text-white transition-colors hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          Manage Schools
        </Link>
      </div>
    </main>
  );
}

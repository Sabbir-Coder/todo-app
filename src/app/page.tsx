import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "./api/auth/[...nextauth]/route";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/login");
  }

  const nameOrEmail = session.user?.name || session.user.email;

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <main className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-3xl font-semibold text-zinc-900">
          Welcome back, {nameOrEmail}
        </h1>
        <p className="mb-6 text-sm text-zinc-500">
          This is your todo app home. From here you can jump into your task
          list and keep track of what needs to get done.
        </p>
        <div className="flex gap-3">
          <Link
            href="/tasks"
            className="inline-flex items-center justify-center rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Go to my tasks
          </Link>
        </div>
      </main>
    </div>
  );
}

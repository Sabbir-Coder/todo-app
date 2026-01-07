"use client";

import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-4 text-2xl font-semibold text-zinc-900">
          Welcome to Todo App
        </h1>
        <p className="mb-8 text-sm text-zinc-500">
          Sign in with your Google account to manage your tasks.
        </p>
        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="flex w-full items-center justify-center rounded-full bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}

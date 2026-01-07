import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";

async function getTasks(userEmail: string) {
  const client = await clientPromise;
  const db = client.db();

  const tasks = await db
    .collection("tasks")
    .find({ userEmail })
    .sort({ createdAt: -1 })
    .toArray();

  return JSON.parse(JSON.stringify(tasks));
}

export default async function TasksPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/login");
  }

  const tasks = await getTasks(session.user.email);

  return (
    <div className="flex min-h-screen justify-center bg-zinc-50 px-4 py-10">
      <main className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-sm">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">My Tasks</h1>
            <p className="text-sm text-zinc-500">
              Signed in as {session.user.email}
            </p>
          </div>
        </header>

        <TaskForm />
        <TaskList tasks={tasks} />
      </main>
    </div>
  );
}

function TaskForm() {
  async function createTask(formData: FormData) {
    "use server";
    const title = formData.get("title");

    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    });
  }

  return (
    <form action={createTask} className="mb-6 flex gap-2">
      <input
        name="title"
        placeholder="Add a new task..."
        className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400"
      />
      <button
        type="submit"
        className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Add
      </button>
    </form>
  );
}

function TaskList({ tasks }: { tasks: any[] }) {
  if (!tasks.length) {
    return (
      <p className="text-sm text-zinc-500">
        You don&apos;t have any tasks yet. Add one above.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li
          key={task._id}
          className="flex items-center justify-between rounded-xl border border-zinc-100 px-3 py-2"
        >
          <span
            className={`text-sm ${
              task.completed ? "text-zinc-400 line-through" : "text-zinc-800"
            }`}
          >
            {task.title}
          </span>
        </li>
      ))}
    </ul>
  );
}



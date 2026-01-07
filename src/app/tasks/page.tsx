import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../api/auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";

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

        <TaskForm userEmail={session.user.email} />
        <TaskList tasks={tasks} userEmail={session.user.email} />
      </main>
    </div>
  );
}

async function createTask(formData: FormData, userEmail: string) {
  "use server";

  const title = String(formData.get("title") || "").trim();
  if (!title) return;

  const client = await clientPromise;
  const db = client.db();

  const now = new Date();
  await db.collection("tasks").insertOne({
    title,
    completed: false,
    userEmail,
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath("/tasks");
}

async function toggleTask(id: string, completed: boolean, userEmail: string) {
  "use server";
  const client = await clientPromise;
  const db = client.db();

  await db.collection("tasks").updateOne(
    { _id: new ObjectId(id), userEmail },
    { $set: { completed, updatedAt: new Date() } }
  );

  revalidatePath("/tasks");
}

async function deleteTask(id: string, userEmail: string) {
  "use server";
  const client = await clientPromise;
  const db = client.db();

  await db
    .collection("tasks")
    .deleteOne({ _id: new ObjectId(id), userEmail });

  revalidatePath("/tasks");
}

function TaskForm({ userEmail }: { userEmail: string }) {
  const create = createTask.bind(null, /* formData */ undefined as any, userEmail);

  async function action(formData: FormData) {
    "use server";
    await createTask(formData, userEmail);
  }

  return (
    <form action={action} className="mb-6 flex gap-2">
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

function TaskList({ tasks, userEmail }: { tasks: any[]; userEmail: string }) {
  if (!tasks.length) {
    return (
      <p className="text-sm text-zinc-500">
        You don&apos;t have any tasks yet. Add one above.
      </p>
    );
  }

  async function toggle(id: string, completed: boolean) {
    "use server";
    await toggleTask(id, completed, userEmail);
  }

  async function remove(id: string) {
    "use server";
    await deleteTask(id, userEmail);
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li
          key={task._id}
          className="flex items-center justify-between rounded-xl border border-zinc-100 px-3 py-2"
        >
          <form
            action={toggle.bind(null, task._id.toString(), !task.completed)}
            className="flex flex-1 items-center gap-2"
          >
            <button
              type="submit"
              className={`h-4 w-4 rounded border ${
                task.completed
                  ? "border-green-500 bg-green-500"
                  : "border-zinc-300"
              }`}
            />
            <span
              className={`text-sm ${
                task.completed ? "text-zinc-400 line-through" : "text-zinc-800"
              }`}
            >
              {task.title}
            </span>
          </form>
          <form action={remove.bind(null, task._id.toString())}>
            <button
              type="submit"
              className="text-xs text-red-500 hover:text-red-600"
            >
              Delete
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}



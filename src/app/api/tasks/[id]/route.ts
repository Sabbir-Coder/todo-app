import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> } // <-- important
) {
  const { id } = await context.params; // <-- await params

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const body = await req.json();
  const completed = body?.completed;

  const client = await clientPromise;
  const db = client.db();

  const result = await db
    .collection("tasks")
    .findOneAndUpdate(
      { _id: objectId, userEmail: session.user.email },
      { $set: { completed, updatedAt: new Date() } },
      { returnDocument: "after" }
    );

  if (!result.value) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(result.value);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> } // <-- important
) {
  const { id } = await context.params; // <-- await params

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const result = await db
    .collection("tasks")
    .deleteOne({ _id: objectId, userEmail: session.user.email });

  if (!result.deletedCount) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

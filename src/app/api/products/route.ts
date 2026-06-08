import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { productStore } from "@/lib/storage";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = productStore.findByUser(userId);
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, imageUrl, description } = await req.json();

  if (!name || !imageUrl) {
    return NextResponse.json({ error: "Name and imageUrl are required" }, { status: 400 });
  }

  const product = productStore.create(userId, { name, imageUrl, description });
  return NextResponse.json({ product }, { status: 201 });
}

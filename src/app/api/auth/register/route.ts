import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { userStore, creditsStore } from "@/lib/storage";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const existing = userStore.findByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = userStore.create({
      email,
      password: hashed,
      name: name || email.split("@")[0],
      credits: 50,
    });

    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, credits: user.credits, createdAt: user.createdAt } });
  } catch {
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 },
    );
  }
}

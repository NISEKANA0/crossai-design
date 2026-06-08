import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { designStore, generationStore } from "@/lib/storage";
import { templateStore } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const design = designStore.findById(id);
  if (!design || design.userId !== userId) {
    return NextResponse.json({ error: "Design not found" }, { status: 404 });
  }

  const generations = generationStore.findByDesign(id);
  const template = design.templateId ? templateStore.findById(design.templateId) : null;

  return NextResponse.json({
    design: { ...design, template, generations },
  });
}

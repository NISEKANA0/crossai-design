import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { designStore, generationStore, creditsStore } from "@/lib/storage";
import { generateProductImage } from "@/lib/agnes-ai/image";
import { templateStore } from "@/lib/storage";

const MAX_GENERATIONS = 4;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productId, templateId, prompt, size, image } = await req.json();

    if (!productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }

    // Build prompt from template
    let templatePrompt = prompt;
    if (templateId) {
      const template = templateStore.findById(templateId);
      if (template?.promptTemplate) {
        templatePrompt = template.promptTemplate;
      }
    }

    // Read product image from local storage
    const productImageData = (image as string);

    // Determine size
    const width = size?.width || 1024;
    const height = size?.height || 1024;
    const sizeStr = height === 0 ? `${width}x0` : `${width}x${height}`;

    // Create design record
    const design = designStore.create(userId, {
      productId,
      templateId: templateId || null,
      size: { width, height },
      prompt: templatePrompt,
      style: templateId || "default",
      status: "PROCESSING",
    });

    // Generate variants using Agnes AI
    const results = [];

    for (let i = 0; i < MAX_GENERATIONS; i++) {
      const variantSuffix = i > 0 ? `, variation ${i}` : "";
      try {
        const result = await generateProductImage({
          prompt: `${templatePrompt}${variantSuffix}`,
          image: productImageData,
          size: sizeStr,
          style: templateId || undefined,
        });

        generationStore.create(design.id, {
          designId: design.id,
          variantIndex: i + 1,
          imageUrl: result.dataUrl,
          promptUsed: result.prompt,
          sizeUsed: { width, height },
        });

        results.push({
          imageUrl: result.dataUrl,
          prompt: result.prompt,
          width: size.width,
          height: size.height,
        });
      } catch {
        results.push({ imageUrl: "", prompt: "", width, height, error: true });
      }
    }

    // Deduct credits
    creditsStore.deduct(userId, 1);

    return NextResponse.json({
      success: true,
      designId: design.id,
      results,
    });
  } catch (err: any) {
    console.error("Generate API error:", err);
    return NextResponse.json(
      { error: err.message || "Generation failed" },
      { status: 500 },
    );
  }
}

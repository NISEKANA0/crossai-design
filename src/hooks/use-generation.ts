/**
 * useGeneration — hook for triggering AI image generation
 */

import { useState, useCallback } from "react";
import { useDesignStore } from "@/store/design-store";

export interface GenerationResult {
  imageUrl: string;
  prompt: string;
  width: number;
  height: number;
}

export function useGeneration() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<GenerationResult[]>([]);

  const { selectedProduct, selectedTemplate, selectedSize, customPrompt, customWidth, customHeight } = useDesignStore();

  const buildPrompt = useCallback(() => {
    const parts: string[] = [];

    if (selectedTemplate?.promptTemplate) {
      parts.push(selectedTemplate.promptTemplate);
    }

    if (customPrompt) {
      parts.push(customPrompt);
    }

    if (selectedTemplate?.style && selectedTemplate.style !== "default") {
      parts.push(`style: ${selectedTemplate.style}`);
    }

    return parts.join(", ") || "Professional product background scene";
  }, [selectedTemplate, customPrompt]);

  const getDimensions = useCallback(() => {
    if (selectedSize.label === "自定义尺寸") {
      return {
        width: parseInt(customWidth, 10) || 1024,
        height: parseInt(customHeight, 10) || 1024,
      };
    }
    return { width: selectedSize.width, height: selectedSize.height };
  }, [selectedSize, customWidth, customHeight]);

  const generate = useCallback(async () => {
    if (!selectedProduct) {
      setError("Please select a product first");
      return;
    }

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      // Read product image as base64 if we stored it locally
      const imageData = (window as any).__productImages?.get(selectedProduct.id);

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          templateId: selectedTemplate?.id,
          prompt: buildPrompt(),
          size: getDimensions(),
          image: imageData, // base64 data URL for image-to-image
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      const newResults: GenerationResult[] = (data.results || []).map((r: any) => ({
        imageUrl: r.imageUrl,
        prompt: r.prompt || "",
        width: r.width || selectedSize.width,
        height: r.height || selectedSize.height,
      }));

      setResults(newResults);
    } catch (err: any) {
      setError(err.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  }, [selectedProduct, selectedTemplate, buildPrompt, getDimensions]);

  return {
    loading,
    error,
    results,
    generate,
    setError,
  };
}

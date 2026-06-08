"use client";

import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export interface Template {
  id: string;
  name: string;
  category: string;
  promptTemplate: string;
  style: string;
  previewUrl?: string | null;
}

interface Props {
  templates: Template[];
  selectedId: string | null;
  onSelect: (t: Template) => void;
}

export function TemplateGrid({ templates, selectedId, onSelect }: Props) {
  const categories = useMemo(() => {
    const cats = new Set(templates.map((t) => t.category));
    return ["全部", ...Array.from(cats)];
  }, [templates]);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">场景模板</h3>

      {/* Filter by category - we'll show all for now, can add filter later */}

      <div className="grid grid-cols-2 gap-2">
        {templates.map((t) => {
          const isSelected = selectedId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`relative rounded-lg border-2 p-3 text-left transition-all hover:border-blue-400 hover:bg-blue-50/30 ${
                isSelected ? "border-blue-500 bg-blue-50/50 shadow-sm" : "border-border"
              }`}
              onClick={() => onSelect(t)}
            >
              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
              <div className="pr-6 mb-2 bg-muted rounded-md h-24 flex items-center justify-center">
                <span className="text-2xl">{getCategoryEmoji(t.category)}</span>
              </div>
              <p className="text-sm font-medium truncate">{t.name}</p>
              <Badge variant="secondary" className="mt-1 text-xs">
                {t.category}
              </Badge>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getCategoryEmoji(category: string): string {
  switch (category) {
    case "室内":
      return "🏠";
    case "户外":
      return "🌿";
    case "场景":
      return "🎨";
    case "节庆":
      return "🎄";
    default:
      return "✨";
  }
}

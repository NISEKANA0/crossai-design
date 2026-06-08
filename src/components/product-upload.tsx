"use client";

import type { Dispatch, SetStateAction } from "react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, X, Loader2 } from "lucide-react";

export interface ProductImage {
  id: string;
  name: string;
  imageUrl: string;
  base64?: string;
}

interface Props {
  files: ProductImage[];
  onChange: Dispatch<SetStateAction<ProductImage[]>>;
  loading?: boolean;
}

export function ProductUpload({ files, onChange, loading }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (!file.type.startsWith("image/")) {
      alert("请上传图片文件 (JPG/PNG)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("图片大小不能超过 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      const newFile: ProductImage = {
        id: crypto.randomUUID(),
        name: file.name,
        imageUrl: base64,
        base64,
      };
      onChange((prev) => [...prev, newFile]);
    };
    reader.readAsDataURL(file);

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(id: string) {
    onChange((prev) => prev.filter((f) => f.id !== id));
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">产品图片上传</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Button
          variant="outline"
          className="h-32 border-2 border-dashed flex-col gap-2 hover:border-blue-400 hover:bg-blue-50/50"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="w-8 h-8 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">点击或拖拽上传</span>
        </Button>

        {files.map((file) => (
          <div key={file.id} className="relative h-32 rounded-lg overflow-hidden border group">
            <img
              src={file.imageUrl}
              alt={file.name}
              className="w-full h-full object-contain"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs truncate">{file.name}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 text-white hover:bg-white/20"
                onClick={() => removeFile(file.id)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleFileSelect}
      />

      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          上传处理中...
        </div>
      )}
    </div>
  );
}

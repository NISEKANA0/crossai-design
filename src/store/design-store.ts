/**
 * Design store — Zustand state for the Design Workbench
 */

import { create } from "zustand";

export interface SelectedProduct {
  id: string;
  name: string;
  imageUrl: string;
  description?: string;
}

export interface SelectedTemplate {
  id: string;
  name: string;
  category: string;
  promptTemplate: string;
  style: string;
}

export interface DesignSize {
  label: string;
  width: number;
  height: number;
}

export const DESIGN_SIZES: DesignSize[] = [
  { label: "亚马逊主图 (1000×1000)", width: 1000, height: 1000 },
  { label: "亚马逊详情页 (1700px)", width: 1700, height: 0 },
  { label: "Instagram 帖子 (1080×1080)", width: 1080, height: 1080 },
  { label: "Facebook 帖子 (1200×630)", width: 1200, height: 630 },
  { label: "Pinterest 帖子 (1000×1500)", width: 1000, height: 1500 },
  { label: "自定义尺寸", width: 1024, height: 1024 },
];

interface DesignState {
  selectedProduct: SelectedProduct | null;
  selectedTemplate: SelectedTemplate | null;
  selectedSize: DesignSize;
  customWidth: string;
  customHeight: string;
  customPrompt: string;
  credits: number;

  setSelectedProduct: (p: SelectedProduct | null) => void;
  setSelectedTemplate: (t: SelectedTemplate | null) => void;
  setSelectedSize: (s: DesignSize) => void;
  setCustomDimensions: (w: string, h: string) => void;
  setCustomPrompt: (p: string) => void;
  setCredits: (c: number) => void;
  reset: () => void;
}

export const useDesignStore = create<DesignState>((set) => ({
  selectedProduct: null,
  selectedTemplate: null,
  selectedSize: DESIGN_SIZES[0],
  customWidth: "",
  customHeight: "",
  customPrompt: "",
  credits: 50,

  setSelectedProduct: (p) => set({ selectedProduct: p }),
  setSelectedTemplate: (t) => set({ selectedTemplate: t }),
  setSelectedSize: (s) => set({ selectedSize: s }),
  setCustomDimensions: (w, h) => set({ customWidth: w, customHeight: h }),
  setCustomPrompt: (p) => set({ customPrompt: p }),
  setCredits: (c) => set({ credits: c }),
  reset: () =>
    set({
      selectedProduct: null,
      selectedTemplate: null,
      selectedSize: DESIGN_SIZES[0],
      customWidth: "",
      customHeight: "",
      customPrompt: "",
    }),
}));

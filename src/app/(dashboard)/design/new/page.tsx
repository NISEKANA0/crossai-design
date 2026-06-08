"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, Plus, Image as ImageIcon, Loader2,
  LayoutTemplate, ImagePlus, Ruler
} from "lucide-react";
import { useDesignStore, DESIGN_SIZES, type SelectedProduct, type SelectedTemplate } from "@/store/design-store";
import { ProductUpload, type ProductImage } from "@/components/product-upload";
import { TemplateGrid, type Template as TemplateType } from "@/components/template-grid";
import { PreviewCanvas } from "@/components/preview-canvas";
import { GenerateButton } from "@/components/generate-button";
import { useGeneration } from "@/hooks/use-generation";

type Product = SelectedProduct;

export default function DesignNewPage() {
  const { data: session } = useSession();
  const router = useRouter();

  // Local state
  const [products, setProducts] = useState<Product[]>([]);
  const [templates, setTemplates] = useState<TemplateType[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [uploadImages, setUploadImages] = useState<ProductImage[]>([]);
  const [savedProducts, setSavedProducts] = useState<SelectedProduct[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Store state
  const {
    selectedTemplate,
    setSelectedTemplate,
    setSelectedSize,
    setSelectedProduct,
    selectedSize,
    customWidth,
    customHeight,
    setCustomDimensions,
    setCustomPrompt,
    customPrompt,
    reset,
  } = useDesignStore();

  // Generation hook
  const { loading, error, results, generate, setError } = useGeneration();

  // Derived selected product
  const selectedProduct = savedProducts.find((p) => p.id === selectedProductId) || null;

  useEffect(() => {
    if (!session) {
      router.push("/login");
      return;
    }
    fetchData();
  }, [session, router]);

  async function fetchData() {
    try {
      const [productsRes, templatesRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/templates"),
      ]);

      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data.products || []);
        setSavedProducts(data.products || []);
      }
      if (templatesRes.ok) {
        const data = await templatesRes.json();
        setTemplates(data.templates || []);
      }
    } catch (err) {
      console.error("Failed to fetch:", err);
    } finally {
      setProductsLoading(false);
      setTemplatesLoading(false);
    }
  }

  function handleUploadComplete(files: ProductImage[]) {
    setUploadImages(files);
    // Auto-save first uploaded image as product
    if (files.length > 0 && savedProducts.length < files.length) {
      const newProduct: SelectedProduct = {
        id: files[0].id,
        name: files[0].name,
        imageUrl: files[0].imageUrl,
      };
      // Save to API
      saveProductToFile(files[0]);
    }
  }

  async function saveProductToFile(image: ProductImage) {
    try {
      // Store locally for image-to-image API call
      (window as any).__productImages = (window as any).__productImages || new Map();
      (window as any).__productImages.set(image.id, image.base64);

      // Also save to backend (we need a URL for the product record)
      // For MVP, we store the product and skip actual server-side image upload
      // The product image data is kept in local storage
      const existing = savedProducts.find(p => p.id === image.id);
      if (!existing) {
        const newProduct: SelectedProduct = {
          id: image.id,
          name: image.name,
          imageUrl: image.imageUrl,
        };
        setSavedProducts(prev => [...prev, newProduct]);
        setSelectedProductId(image.id);
        setSelectedProduct(newProduct);
      }
    } catch (err) {
      console.error("Failed to save product:", err);
    }
  }

  function handleGenerate() {
    // Auto-select the first uploaded product if none selected
    if (!selectedProductId && savedProducts.length > 0) {
      setSelectedProductId(savedProducts[0].id);
      setSelectedProduct(savedProducts[0]);
    }
    generate();
  }

  // Build the size label for display
  const currentSizeLabel = selectedSize.label === "自定义尺寸"
    ? `${customWidth || 1024} × ${customHeight || 1024}`
    : selectedSize.label;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <div className="border-b px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-1" />
              返回
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-6" />
          <h1 className="text-lg font-semibold">新建设计</h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {selectedProduct && (
            <span className="flex items-center gap-1">
              <ImageIcon className="w-4 h-4" />
              {selectedProduct.name}
            </span>
          )}
          {selectedTemplate && (
            <Badge variant="secondary">
              {selectedTemplate.name}
            </Badge>
          )}
          <span>{currentSizeLabel}</span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <ScrollArea className="w-full sm:w-[420px] flex-shrink-0 border-r p-4 space-y-6">
          {/* 1. Product Upload */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <ImagePlus className="w-4 h-4" />
                产品上传
              </h3>

              <ProductUpload files={uploadImages} onChange={setUploadImages} />

              {/* Existing products selection */}
              {savedProducts.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">选择已有产品</label>
                  <div className="grid grid-cols-3 gap-2">
                    {savedProducts.map((p) => {
                      const isSelected = selectedProductId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`rounded-lg border-2 overflow-hidden transition-all hover:border-blue-400 ${
                            isSelected ? "border-blue-500 ring-2 ring-blue-200" : "border-border"
                          }`}
                          onClick={() => {
                            setSelectedProductId(p.id);
                            setSelectedProduct(p);
                            (window as any).__productImages = (window as any).__productImages || new Map();
                            (window as any).__productImages.set(p.id, p.imageUrl);
                          }}
                        >
                          <div className="aspect-square bg-muted flex items-center justify-center">
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2. Template */}
          <Card>
            <CardContent className="pt-4">
              {templatesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : templates.length === 0 ? (
                <div className="text-center py-4 text-sm text-muted-foreground">
                  暂无模板数据，请先运行 seed 脚本
                </div>
              ) : (
                <TemplateGrid
                  templates={templates}
                  selectedId={selectedTemplate?.id || null}
                  onSelect={(t: TemplateType) => {
                    setSelectedTemplate(t as SelectedTemplate);
                  }}
                />
              )}
            </CardContent>
          </Card>

          {/* 3. Size */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Ruler className="w-4 h-4" />
                尺寸设置
              </h3>

              <Select
                value={selectedSize.label}
                onValueChange={(val) => {
                  const size = DESIGN_SIZES.find((s) => s.label === val);
                  if (size) setSelectedSize(size);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DESIGN_SIZES.map((s) => (
                    <SelectItem key={s.label} value={s.label}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedSize.label === "自定义尺寸" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">宽度 (px)</label>
                    <Input
                      placeholder="1024"
                      value={customWidth}
                      onChange={(e) => setCustomDimensions(e.target.value, customHeight)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">高度 (px)</label>
                    <Input
                      placeholder="1024"
                      value={customHeight}
                      onChange={(e) => setCustomDimensions(customWidth, e.target.value)}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 4. Prompt */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <LayoutTemplate className="w-4 h-4" />
                生成选项
              </h3>
              <Input
                placeholder="补充提示词（可选）..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
              />

              <GenerateButton onClick={handleGenerate} loading={loading} disabled={!selectedProduct || !selectedTemplate} />
            </CardContent>
          </Card>
        </ScrollArea>

        {/* Right Panel — Preview */}
        <div className="flex-1 p-4 overflow-hidden">
          <PreviewCanvas
            results={results}
            loading={loading}
            error={error}
            onRetry={handleGenerate}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { AlertCircle, Download, RefreshCw, Image as ImageIcon } from "lucide-react";

export interface GenerationItem {
  imageUrl: string;
  prompt: string;
  width: number;
  height: number;
  error?: boolean;
}

interface Props {
  results: GenerationItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function PreviewCanvas({ results, loading, error, onRetry }: Props) {
  return (
    <Card className="h-full flex flex-col">
      <CardContent className="flex-1 flex flex-col p-6 gap-4">
        <h3 className="text-sm font-medium text-muted-foreground">AI 生成结果</h3>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col items-center justify-center gap-4 py-12"
          >
            <div className="w-16 h-16 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin" />
            <div className="text-center space-y-2">
              <p className="text-sm font-medium">AI 正在生成图片...</p>
              <p className="text-xs text-muted-foreground">通常需要 15~30 秒</p>
            </div>
            <Progress value={60} className="w-48" />
          </motion.div>
        )}

        {error && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-3 p-6">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
              <p className="text-sm text-red-600">{error}</p>
              <Button variant="outline" onClick={onRetry}>
                <RefreshCw className="w-4 h-4 mr-2" />
                再试一次
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-3 py-12 text-muted-foreground">
              <ImageIcon className="w-16 h-16 mx-auto opacity-30" />
              <p className="text-sm">选择产品和模板后点击生成</p>
            </div>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {results.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="relative rounded-lg overflow-hidden border bg-muted/50 aspect-square"
              >
                {r.error ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                    <p className="text-xs">生成失败</p>
                  </div>
                ) : (
                  <>
                    <img
                      src={r.imageUrl}
                      alt={`Result ${i + 1}`}
                      className="w-full h-full object-contain"
                    />
                    <a
                      href={r.imageUrl}
                      download={`crossai-result-${i + 1}.png`}
                      className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-black/60 text-white flex items-center justify-center opacity-0 hover:bg-black/80 transition-all"
                      title="下载图片"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </>
                )}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-white text-[10px] truncate">{r.prompt}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, Sparkles, ImageIcon, Scan, Zap } from "lucide-react";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20 sm:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm mb-8">
          <Sparkles className="w-4 h-4" />
          AI 驱动的跨境电商视觉设计
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-6">
          上传产品图，
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> 一键生成营销素材</span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
          面向跨境卖家的 AI 视觉设计平台。选择场景模板，设置尺寸，AI 自动生成亚马逊、Shopify、Instagram 等平台所需的高质量营销图片。
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link href="/register">
            <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 text-base">
              免费开始
            </Button>
          </Link>
          <Link href="#features">
            <Button variant="outline" size="lg" className="px-8 text-base">
              了解更多
            </Button>
          </Link>
        </div>

        {/* Feature cards */}
        <div id="features" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          <Card className="border-0 shadow-none bg-white/80 backdrop-blur">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto">
                <ImageIcon className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold">产品上传</h3>
              <p className="text-sm text-muted-foreground">上传白底产品图，AI 自动检测背景并支持手动抠图</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-none bg-white/80 backdrop-blur">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mx-auto">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold">场景生成</h3>
              <p className="text-sm text-muted-foreground">20+ 场景模板，一键生成产品场景营销图</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-none bg-white/80 backdrop-blur">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mx-auto">
                <Scan className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold">尺寸适配</h3>
              <p className="text-sm text-muted-foreground">亚马逊主图、详情页、社媒各平台尺寸一键输出</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-none bg-white/80 backdrop-blur">
            <CardContent className="pt-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mx-auto">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="font-semibold">AI 加速</h3>
              <p className="text-sm text-muted-foreground">Agnes AI 驱动，30 秒内生成高质量营销素材</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

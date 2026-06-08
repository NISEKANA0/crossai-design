import { LandingHero } from "@/components/landing-hero";

export default function HomePage() {
  return (
    <>
      <LandingHero />

      {/* How it works */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">三步完成设计</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "上传产品", desc: "上传你的产品白底图（JPG/PNG，最大 10MB）" },
              { step: "02", title: "选择模板", desc: "从 20+ 场景模板中选择适合的场景和风格" },
              { step: "03", title: "一键生成", desc: "设置输出尺寸，AI 自动生成高质量营销素材" },
            ].map((item) => (
              <div key={item.step} className="text-center space-y-3">
                <div className="text-5xl font-black bg-gradient-to-br from-blue-600 to-purple-600 bg-clip-text text-transparent opacity-20">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl font-bold">准备好开始了吗？</h2>
          <p className="text-lg text-muted-foreground">
            免费注册，立即体验 AI 驱动的跨境电商视觉设计
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/register"
              className="inline-flex items-center justify-center px-8 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium text-base transition-all"
            >
              免费注册
            </a>
            <a
              href="/login"
              className="inline-flex items-center justify-center px-8 py-3 rounded-lg border border-border bg-background hover:bg-muted font-medium text-base transition-all"
            >
              登录
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { Button } from "@fan-creator/ui";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center py-12 md:py-20 px-4">
        <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight mb-4 md:mb-6">
          连接创作者与粉丝的
          <br className="hidden sm:block" />
          <span className="text-primary">创意平台</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground mb-6 md:mb-8 max-w-2xl mx-auto px-4">
          专为小众偶像、KOL及其他粉丝创作者设计的创意预售与活动服务平台，
          帮助创作者将粉丝的热情直接转化为可持续的收入。
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
          <Button size="lg" className="w-full sm:w-auto" asChild>
            <Link href="/creators/apply">成为创作者</Link>
          </Button>
          <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
            <Link href="/projects">浏览项目</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-20 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">平台特色</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
          <div className="text-center p-4 md:p-6 bg-card rounded-lg border">
            <div className="text-3xl md:text-4xl mb-3 md:mb-4">🛍️</div>
            <h3 className="text-lg md:text-xl font-semibold mb-2">周边预售</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              轻松发起周边商品预售项目，将创意作品转化为实体商品收入
            </p>
          </div>
          <div className="text-center p-4 md:p-6 bg-card rounded-lg border">
            <div className="text-3xl md:text-4xl mb-3 md:mb-4">🎉</div>
            <h3 className="text-lg md:text-xl font-semibold mb-2">活动管理</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              发布线下粉丝活动并管理票务，与核心粉丝建立更深层的连接
            </p>
          </div>
          <div className="text-center p-4 md:p-6 bg-card rounded-lg border sm:col-span-2 lg:col-span-1">
            <div className="text-3xl md:text-4xl mb-3 md:mb-4">🤝</div>
            <h3 className="text-lg md:text-xl font-semibold mb-2">供应商网络</h3>
            <p className="text-sm md:text-base text-muted-foreground">
              对接优质的设计师和生产商，获得专业的后端服务支持
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-muted rounded-lg p-6 md:p-12 text-center mx-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">准备开始了吗？</h2>
        <p className="text-sm md:text-base text-muted-foreground mb-4 md:mb-6">
          加入我们的平台，开启你的创作者之旅
        </p>
        <Button size="lg" className="w-full sm:w-auto" asChild>
          <Link href="/register">立即注册</Link>
        </Button>
      </section>
    </div>
  );
}

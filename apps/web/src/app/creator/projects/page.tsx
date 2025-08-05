'use client'

import Link from "next/link";
import { Button } from "@fan-creator/ui";
import { useAuth } from "@/hooks/useAuth";

export default function CreatorProjectsPage() {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">我的项目</h1>
          <p className="text-muted-foreground">
            管理您的预售项目和活动
          </p>
        </div>
        <Button asChild>
          <Link href="/creator/projects/new">创建新项目</Link>
        </Button>
      </div>

      <div className="grid gap-6">
        {/* Empty state */}
        <div className="text-center py-12 border-2 border-dashed border-muted rounded-lg">
          <div className="text-4xl mb-4">📦</div>
          <h3 className="text-lg font-semibold mb-2">还没有项目</h3>
          <p className="text-muted-foreground mb-4">
            创建您的第一个预售项目或活动来开始吧
          </p>
          <Button asChild>
            <Link href="/creator/projects/new">创建项目</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
'use client'

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@fan-creator/ui";
import { mockApi } from "@/lib/mock-data";

export default function CreatorsPage() {
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCreators = async () => {
      setLoading(true);
      try {
        const response = await mockApi.getCreators();
        setCreators(response.data);
      } catch (error) {
        console.error('Failed to load creators:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCreators();
  }, []);
  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">创作者</h1>
        <Button className="w-full sm:w-auto" asChild>
          <Link href="/creators/apply">申请成为创作者</Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="border rounded-lg p-6 animate-pulse">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-muted rounded-full mr-4"></div>
                <div className="flex-1">
                  <div className="bg-muted h-4 rounded mb-2"></div>
                  <div className="bg-muted h-3 rounded w-2/3"></div>
                </div>
              </div>
              <div className="bg-muted h-3 rounded mb-4"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted h-8 rounded"></div>
                <div className="bg-muted h-8 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {creators.map((creator) => (
              <div key={creator.id} className="border rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow bg-card">
                <div className="flex items-center mb-4">
                  <img
                    src={creator.avatar}
                    alt={creator.displayName}
                    className="w-12 h-12 rounded-full mr-4 object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{creator.displayName}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {creator.creationFields.join(", ")}
                    </p>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{creator.bio}</p>
                
                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <span className="text-muted-foreground block">粉丝数量</span>
                    <p className="font-semibold">{creator.fanbaseSize.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">项目数量</span>
                    <p className="font-semibold">{creator.projectCount}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">成功率</span>
                    <p className="font-semibold">{creator.successRate}%</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">总筹款</span>
                    <p className="font-semibold">¥{creator.totalRaised.toLocaleString()}</p>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/creators/${creator.id}`}>查看详情</Link>
                </Button>
              </div>
            ))}
          </div>

          {creators.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">👨‍🎨</div>
              <h3 className="text-lg font-semibold mb-2">暂无创作者</h3>
              <p className="text-muted-foreground">还没有创作者加入平台</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
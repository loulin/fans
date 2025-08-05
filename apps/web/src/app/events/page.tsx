'use client'

import { useState, useEffect } from "react";
import { ProjectCard } from "@fan-creator/ui";
import { mockApi } from "@/lib/mock-data";

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      try {
        const response = await mockApi.getProjects({ type: 'event' });
        setEvents(response.data);
      } catch (error) {
        console.error('Failed to load events:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">活动项目</h1>
        <div className="flex gap-2">
          <select className="px-3 py-2 border rounded-md">
            <option value="upcoming">即将开始</option>
            <option value="active">报名中</option>
            <option value="completed">已结束</option>
          </select>
          <select className="px-3 py-2 border rounded-md">
            <option value="all">全部地区</option>
            <option value="beijing">北京</option>
            <option value="shanghai">上海</option>
            <option value="guangzhou">广州</option>
            <option value="shenzhen">深圳</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border rounded-lg p-4 animate-pulse">
              <div className="bg-muted h-48 rounded mb-4"></div>
              <div className="bg-muted h-4 rounded mb-2"></div>
              <div className="bg-muted h-4 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {events.map((event) => (
              <ProjectCard 
                key={event.id}
                id={event.id}
                title={event.title}
                description={event.description}
                creatorName={event.creatorName}
                creatorAvatar={event.creatorAvatar}
                coverImage={event.imageUrl}
                projectType={event.projectType}
                status={event.status}
                targetAmount={event.targetAmount}
                currentAmount={event.currentAmount}
                targetQuantity={event.targetQuantity}
                currentQuantity={event.currentQuantity}
                deadline={event.deadline}
                unitPrice={event.unitPrice}
                className=""
                onView={(id: string) => console.log('View event:', id)}
                onSupport={(id: string) => console.log('Support event:', id)}
              />
            ))}
          </div>

          {events.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🎉</div>
              <h3 className="text-lg font-semibold mb-2">暂无活动</h3>
              <p className="text-muted-foreground">还没有活动项目</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
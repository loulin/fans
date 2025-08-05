'use client'

import { useState, useEffect } from "react";
import { ProjectCard } from "@fan-creator/ui";
import { mockApi } from "@/lib/mock-data";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'active',
  });

  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true);
      try {
        const response = await mockApi.getProjects(filters);
        setProjects(response.data);
      } catch (error) {
        console.error('Failed to load projects:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">所有项目</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <select 
            className="px-3 py-2 border rounded-md text-sm"
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          >
            <option value="all">全部类型</option>
            <option value="presale">预售项目</option>
            <option value="event">活动项目</option>
          </select>
          <select 
            className="px-3 py-2 border rounded-md text-sm"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="active">进行中</option>
            <option value="completed">已完成</option>
            <option value="failed">未达成</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
            {projects.map((project) => (
              <ProjectCard 
                key={project.id}
                id={project.id}
                title={project.title}
                description={project.description}
                creatorName={project.creatorName}
                creatorAvatar={project.creatorAvatar}
                coverImage={project.imageUrl}
                projectType={project.projectType}
                status={project.status}
                targetAmount={project.targetAmount}
                currentAmount={project.currentAmount}
                targetQuantity={project.targetQuantity}
                currentQuantity={project.currentQuantity}
                deadline={project.deadline}
                unitPrice={project.unitPrice}
                className=""
                onView={(id: string) => console.log('View project:', id)}
                onSupport={(id: string) => console.log('Support project:', id)}
              />
            ))}
          </div>

          {projects.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📦</div>
              <h3 className="text-lg font-semibold mb-2">暂无项目</h3>
              <p className="text-muted-foreground">当前筛选条件下没有找到项目</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
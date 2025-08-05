'use client'

import { useState } from "react";
import { Button, Input, Label, Textarea } from "@fan-creator/ui";

export default function NewProjectPage() {
  const [projectType, setProjectType] = useState<'presale' | 'event' | ''>('');

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">创建新项目</h1>
        <p className="text-muted-foreground">
          选择项目类型并填写基本信息
        </p>
      </div>

      <form className="space-y-6">
        <div>
          <Label>项目类型</Label>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <button
              type="button"
              className={`p-4 border rounded-lg text-left transition-colors ${
                projectType === 'presale' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-muted hover:border-primary/50'
              }`}
              onClick={() => setProjectType('presale')}
            >
              <div className="text-2xl mb-2">🛍️</div>
              <h3 className="font-semibold">预售项目</h3>
              <p className="text-sm text-muted-foreground">
                发起周边商品预售
              </p>
            </button>
            
            <button
              type="button"
              className={`p-4 border rounded-lg text-left transition-colors ${
                projectType === 'event' 
                  ? 'border-primary bg-primary/5' 
                  : 'border-muted hover:border-primary/50'
              }`}
              onClick={() => setProjectType('event')}
            >
              <div className="text-2xl mb-2">🎉</div>
              <h3 className="font-semibold">活动项目</h3>
              <p className="text-sm text-muted-foreground">
                组织线下粉丝活动
              </p>
            </button>
          </div>
        </div>

        {projectType && (
          <>
            <div>
              <Label htmlFor="title">项目标题</Label>
              <Input
                id="title"
                placeholder="请输入项目标题"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">项目描述</Label>
              <Textarea
                id="description"
                placeholder="详细描述您的项目..."
                rows={4}
                required
              />
            </div>

            {projectType === 'presale' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="targetQuantity">目标数量</Label>
                    <Input
                      id="targetQuantity"
                      type="number"
                      placeholder="100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="unitPrice">单价 (元)</Label>
                    <Input
                      id="unitPrice"
                      type="number"
                      step="0.01"
                      placeholder="99.00"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="productType">商品类型</Label>
                  <select
                    id="productType"
                    className="w-full px-3 py-2 border border-input rounded-md"
                    required
                  >
                    <option value="">请选择商品类型</option>
                    <option value="tshirt">T恤</option>
                    <option value="hoodie">卫衣</option>
                    <option value="badge">徽章</option>
                    <option value="sticker">贴纸</option>
                    <option value="other">其他</option>
                  </select>
                </div>
              </>
            )}

            {projectType === 'event' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxAttendees">最大参与人数</Label>
                    <Input
                      id="maxAttendees"
                      type="number"
                      placeholder="30"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="ticketPrice">门票价格 (元)</Label>
                    <Input
                      id="ticketPrice"
                      type="number"
                      step="0.01"
                      placeholder="88.00"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="venue">活动地点</Label>
                  <Input
                    id="venue"
                    placeholder="请输入活动地点"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="eventDate">活动时间</Label>
                  <Input
                    id="eventDate"
                    type="datetime-local"
                    required
                  />
                </div>
              </>
            )}

            <div>
              <Label htmlFor="deadline">截止时间</Label>
              <Input
                id="deadline"
                type="datetime-local"
                required
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" className="flex-1">
                创建项目
              </Button>
              <Button type="button" variant="outline" className="flex-1">
                保存草稿
              </Button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
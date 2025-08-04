import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { X, Upload } from 'lucide-react'
import { cn } from '../lib/utils'

export interface CreatorApplicationData {
  displayName: string
  bio: string
  creationFields: string[]
  fanbaseSize: number
  socialLinks: { platform: string; url: string }[]
  portfolios: File[]
}

export interface CreatorApplicationFormProps {
  initialData?: Partial<CreatorApplicationData>
  onSubmit: (data: CreatorApplicationData) => void
  onCancel?: () => void
  isLoading?: boolean
  className?: string
}

const creationFieldOptions = [
  '插画设计',
  '平面设计',
  '服装设计',
  '音乐创作',
  '视频制作',
  '摄影',
  '手工艺品',
  '数字艺术',
  '文学创作',
  '其他'
]

const socialPlatforms = [
  { value: 'weibo', label: '微博' },
  { value: 'xiaohongshu', label: '小红书' },
  { value: 'douyin', label: '抖音' },
  { value: 'bilibili', label: 'B站' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'twitter', label: 'Twitter' },
]

export function CreatorApplicationForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  className,
}: CreatorApplicationFormProps) {
  const [formData, setFormData] = React.useState<CreatorApplicationData>({
    displayName: initialData?.displayName || '',
    bio: initialData?.bio || '',
    creationFields: initialData?.creationFields || [],
    fanbaseSize: initialData?.fanbaseSize || 0,
    socialLinks: initialData?.socialLinks || [],
    portfolios: initialData?.portfolios || [],
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const handleFieldChange = (field: keyof CreatorApplicationData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const addCreationField = (field: string) => {
    if (!formData.creationFields.includes(field)) {
      handleFieldChange('creationFields', [...formData.creationFields, field])
    }
  }

  const removeCreationField = (field: string) => {
    handleFieldChange('creationFields', formData.creationFields.filter(f => f !== field))
  }

  const addSocialLink = () => {
    handleFieldChange('socialLinks', [
      ...formData.socialLinks,
      { platform: '', url: '' }
    ])
  }

  const updateSocialLink = (index: number, field: 'platform' | 'url', value: string) => {
    const newLinks = [...formData.socialLinks]
    newLinks[index] = { ...newLinks[index], [field]: value }
    handleFieldChange('socialLinks', newLinks)
  }

  const removeSocialLink = (index: number) => {
    handleFieldChange('socialLinks', formData.socialLinks.filter((_, i) => i !== index))
  }

  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      const newFiles = Array.from(files)
      handleFieldChange('portfolios', [...formData.portfolios, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    handleFieldChange('portfolios', formData.portfolios.filter((_, i) => i !== index))
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.displayName.trim()) {
      newErrors.displayName = '请输入显示名称'
    }

    if (!formData.bio.trim()) {
      newErrors.bio = '请输入个人简介'
    }

    if (formData.creationFields.length === 0) {
      newErrors.creationFields = '请至少选择一个创作领域'
    }

    if (formData.fanbaseSize < 0) {
      newErrors.fanbaseSize = '粉丝数量不能为负数'
    }

    if (formData.portfolios.length === 0) {
      newErrors.portfolios = '请至少上传一个作品集文件'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  return (
    <Card className={cn('w-full max-w-2xl mx-auto', className)}>
      <CardHeader>
        <CardTitle>创作者入驻申请</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">基本信息</h3>
            
            <div className="space-y-2">
              <Label htmlFor="displayName">显示名称 *</Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) => handleFieldChange('displayName', e.target.value)}
                placeholder="请输入您的创作者名称"
                className={errors.displayName ? 'border-destructive' : ''}
              />
              {errors.displayName && (
                <p className="text-sm text-destructive">{errors.displayName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">个人简介 *</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => handleFieldChange('bio', e.target.value)}
                placeholder="请简要介绍您的创作背景和特色"
                rows={4}
                className={errors.bio ? 'border-destructive' : ''}
              />
              {errors.bio && (
                <p className="text-sm text-destructive">{errors.bio}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fanbaseSize">粉丝数量</Label>
              <Input
                id="fanbaseSize"
                type="number"
                value={formData.fanbaseSize}
                onChange={(e) => handleFieldChange('fanbaseSize', parseInt(e.target.value) || 0)}
                placeholder="请输入您的大致粉丝数量"
                min="0"
                className={errors.fanbaseSize ? 'border-destructive' : ''}
              />
              {errors.fanbaseSize && (
                <p className="text-sm text-destructive">{errors.fanbaseSize}</p>
              )}
            </div>
          </div>

          {/* 创作领域 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">创作领域 *</h3>
            
            <Select onValueChange={addCreationField}>
              <SelectTrigger>
                <SelectValue placeholder="选择您的创作领域" />
              </SelectTrigger>
              <SelectContent>
                {creationFieldOptions.map((field) => (
                  <SelectItem key={field} value={field}>
                    {field}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex flex-wrap gap-2">
              {formData.creationFields.map((field) => (
                <Badge key={field} variant="secondary" className="gap-1">
                  {field}
                  <button
                    type="button"
                    onClick={() => removeCreationField(field)}
                    className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            
            {errors.creationFields && (
              <p className="text-sm text-destructive">{errors.creationFields}</p>
            )}
          </div>

          {/* 社交媒体链接 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">社交媒体链接</h3>
              <Button type="button" variant="outline" size="sm" onClick={addSocialLink}>
                添加链接
              </Button>
            </div>

            {formData.socialLinks.map((link, index) => (
              <div key={index} className="flex gap-2">
                <Select
                  value={link.platform}
                  onValueChange={(value) => updateSocialLink(index, 'platform', value)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="平台" />
                  </SelectTrigger>
                  <SelectContent>
                    {socialPlatforms.map((platform) => (
                      <SelectItem key={platform.value} value={platform.value}>
                        {platform.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={link.url}
                  onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                  placeholder="请输入链接地址"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => removeSocialLink(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* 作品集上传 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">作品集 *</h3>
            
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  点击上传或拖拽文件到此区域
                </p>
                <p className="text-xs text-muted-foreground">
                  支持 JPG、PNG、PDF 格式，单个文件不超过 10MB
                </p>
              </div>
              <input
                type="file"
                multiple
                accept="image/*,.pdf"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {formData.portfolios.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">已上传文件：</p>
                {formData.portfolios.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm truncate">{file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            {errors.portfolios && (
              <p className="text-sm text-destructive">{errors.portfolios}</p>
            )}
          </div>

          {/* 提交按钮 */}
          <div className="flex gap-4 pt-4">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                取消
              </Button>
            )}
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? '提交中...' : '提交申请'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
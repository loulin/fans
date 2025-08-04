import type { Meta, StoryObj } from '@storybook/react'
import { ProjectCard } from './project-card'

const meta: Meta<typeof ProjectCard> = {
  title: 'Business/ProjectCard',
  component: ProjectCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof meta>

const baseProject = {
  id: 'project-1',
  title: '限定款卫衣预售',
  description: '这是一个非常棒的卫衣设计，采用优质面料制作，限量发售。设计灵感来源于现代都市生活，融合了简约与时尚的元素。',
  creatorName: '设计师小王',
  creatorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
  coverImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=225&fit=crop',
  deadline: new Date('2024-12-31'),
  unitPrice: 199,
}

export const PresaleActive: Story = {
  args: {
    ...baseProject,
    projectType: 'presale',
    status: 'active',
    targetQuantity: 100,
    currentQuantity: 65,
  },
}

export const PresaleDraft: Story = {
  args: {
    ...baseProject,
    projectType: 'presale',
    status: 'draft',
    targetQuantity: 100,
    currentQuantity: 0,
  },
}

export const PresaleCompleted: Story = {
  args: {
    ...baseProject,
    projectType: 'presale',
    status: 'completed',
    targetQuantity: 100,
    currentQuantity: 100,
  },
}

export const PresaleFailed: Story = {
  args: {
    ...baseProject,
    projectType: 'presale',
    status: 'failed',
    targetQuantity: 100,
    currentQuantity: 25,
    deadline: new Date('2023-12-31'), // 过期
  },
}

export const EventActive: Story = {
  args: {
    ...baseProject,
    title: '粉丝见面会',
    description: '与创作者面对面交流的绝佳机会！我们将在温馨的咖啡厅举办小型见面会，分享创作心得，回答粉丝问题。',
    projectType: 'event',
    status: 'active',
    targetAmount: 2640,
    currentAmount: 1584,
    unitPrice: 88,
    coverImage: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=400&h=225&fit=crop',
  },
}

export const EventCompleted: Story = {
  args: {
    ...baseProject,
    title: '创作工作坊',
    description: '学习专业的设计技巧，与同好一起创作。工作坊将提供所有必要的材料和工具，适合初学者和有经验的创作者。',
    projectType: 'event',
    status: 'completed',
    targetAmount: 1500,
    currentAmount: 1500,
    unitPrice: 150,
    coverImage: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=225&fit=crop',
  },
}

export const WithoutImage: Story = {
  args: {
    ...baseProject,
    coverImage: undefined,
    projectType: 'presale',
    status: 'active',
    targetQuantity: 50,
    currentQuantity: 20,
  },
}

export const LongTitle: Story = {
  args: {
    ...baseProject,
    title: '这是一个非常非常长的项目标题，用来测试文本截断功能是否正常工作',
    projectType: 'presale',
    status: 'active',
    targetQuantity: 100,
    currentQuantity: 30,
  },
}

export const ExpiredProject: Story = {
  args: {
    ...baseProject,
    projectType: 'presale',
    status: 'active',
    targetQuantity: 100,
    currentQuantity: 80,
    deadline: new Date('2023-01-01'), // 已过期
  },
}

export const Interactive: Story = {
  args: {
    ...baseProject,
    projectType: 'presale',
    status: 'active',
    targetQuantity: 100,
    currentQuantity: 45,
    onSupport: (id: string) => alert(`支持项目: ${id}`),
    onView: (id: string) => alert(`查看项目: ${id}`),
  },
}
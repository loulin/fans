// Mock data for development and testing

export const mockProjects = [
  {
    id: "1",
    title: "限定款卫衣预售",
    description: "独特设计的限定款卫衣，采用优质面料制作，限量发售100件。设计灵感来源于现代都市生活，融合了街头文化和艺术元素。",
    imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=300&fit=crop",
    creatorName: "设计师小王",
    creatorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    targetAmount: 10000,
    currentAmount: 7500,
    targetQuantity: 100,
    currentQuantity: 75,
    deadline: new Date("2024-12-31"),
    status: "active" as const,
    projectType: "presale" as const,
    unitPrice: 100,
  },
  {
    id: "2",
    title: "粉丝见面会",
    description: "与粉丝面对面交流的温馨聚会，分享创作心得，现场互动游戏，还有精美礼品赠送。",
    imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=300&fit=crop",
    creatorName: "创作者小李",
    creatorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    targetAmount: 2640,
    currentAmount: 1980,
    targetQuantity: 30,
    currentQuantity: 22,
    deadline: new Date("2024-11-15"),
    status: "active" as const,
    projectType: "event" as const,
    unitPrice: 88,
  },
  {
    id: "3",
    title: "音乐分享会",
    description: "分享最新创作的音乐作品，现场演奏，与观众互动交流音乐创作的心路历程。",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop",
    creatorName: "音乐人小张",
    creatorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
    targetAmount: 1500,
    currentAmount: 800,
    targetQuantity: 20,
    currentQuantity: 12,
    deadline: new Date("2024-12-20"),
    status: "active" as const,
    projectType: "event" as const,
    unitPrice: 75,
  },
  {
    id: "4",
    title: "手工陶瓷杯预售",
    description: "纯手工制作的陶瓷杯，每一个都是独一无二的艺术品，适合收藏和日常使用。",
    imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=300&fit=crop",
    creatorName: "陶艺师小陈",
    creatorAvatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
    targetAmount: 5000,
    currentAmount: 3200,
    targetQuantity: 50,
    currentQuantity: 32,
    deadline: new Date("2024-11-30"),
    status: "active" as const,
    projectType: "presale" as const,
    unitPrice: 100,
  },
]

export const mockCreators = [
  {
    id: "1",
    displayName: "设计师小王",
    bio: "专注于插画设计和周边产品开发，擅长将创意转化为实用的生活用品。",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    fanbaseSize: 5000,
    creationFields: ["插画", "设计"],
    projectCount: 3,
    successRate: 85,
    totalRaised: 25000,
    joinDate: new Date("2023-06-15"),
  },
  {
    id: "2",
    displayName: "创作者小李",
    bio: "音乐创作者，喜欢与粉丝分享创作过程，致力于创作有温度的音乐作品。",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    fanbaseSize: 3200,
    creationFields: ["音乐", "表演"],
    projectCount: 2,
    successRate: 100,
    totalRaised: 15000,
    joinDate: new Date("2023-08-20"),
  },
  {
    id: "3",
    displayName: "音乐人小张",
    bio: "独立音乐人，专注于原创音乐创作，希望通过音乐传递正能量。",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face",
    fanbaseSize: 2800,
    creationFields: ["音乐", "作词"],
    projectCount: 1,
    successRate: 80,
    totalRaised: 8000,
    joinDate: new Date("2023-10-10"),
  },
  {
    id: "4",
    displayName: "陶艺师小陈",
    bio: "传统陶艺与现代设计的结合者，每一件作品都承载着匠人精神。",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
    fanbaseSize: 1500,
    creationFields: ["陶艺", "手工"],
    projectCount: 2,
    successRate: 90,
    totalRaised: 12000,
    joinDate: new Date("2023-09-05"),
  },
]

export const mockEvents = mockProjects.filter(project => project.projectType === 'event')

export const mockPresaleProjects = mockProjects.filter(project => project.projectType === 'presale')

// Mock API functions
export const mockApi = {
  getProjects: async (filters?: { type?: string; status?: string }) => {
    await new Promise(resolve => setTimeout(resolve, 500)) // Simulate API delay
    
    let filteredProjects = [...mockProjects]
    
    if (filters?.type && filters.type !== 'all') {
      filteredProjects = filteredProjects.filter(p => p.projectType === filters.type)
    }
    
    if (filters?.status && filters.status !== 'all') {
      filteredProjects = filteredProjects.filter(p => p.status === filters.status)
    }
    
    return {
      data: filteredProjects,
      total: filteredProjects.length,
      page: 1,
      pageSize: 20,
    }
  },

  getProject: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const project = mockProjects.find(p => p.id === id)
    if (!project) {
      throw new Error('Project not found')
    }
    
    return { data: project }
  },

  getCreators: async () => {
    await new Promise(resolve => setTimeout(resolve, 400))
    
    return {
      data: mockCreators,
      total: mockCreators.length,
      page: 1,
      pageSize: 20,
    }
  },

  getCreator: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const creator = mockCreators.find(c => c.id === id)
    if (!creator) {
      throw new Error('Creator not found')
    }
    
    return { data: creator }
  },

  supportProject: async (projectId: string, amount: number) => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock successful support
    return {
      success: true,
      orderId: `order_${Date.now()}`,
      message: '支持成功！',
    }
  },
}
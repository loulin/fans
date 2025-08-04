import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProjectCard } from '../components/project-card'

const mockProject = {
  id: 'project-1',
  title: '限定款卫衣预售',
  description: '这是一个很棒的卫衣设计项目',
  creatorName: '测试创作者',
  projectType: 'presale' as const,
  status: 'active' as const,
  targetQuantity: 100,
  currentQuantity: 50,
  deadline: new Date('2025-12-31'),
  unitPrice: 199,
}

describe('ProjectCard', () => {
  it('renders project information correctly', () => {
    render(<ProjectCard {...mockProject} />)
    
    expect(screen.getByText('限定款卫衣预售')).toBeInTheDocument()
    expect(screen.getByText('这是一个很棒的卫衣设计项目')).toBeInTheDocument()
    expect(screen.getByText('by 测试创作者')).toBeInTheDocument()
    expect(screen.getByText('¥199.00')).toBeInTheDocument()
  })

  it('displays correct project type badge', () => {
    render(<ProjectCard {...mockProject} />)
    expect(screen.getByText('🛍️ 预售')).toBeInTheDocument()
  })

  it('displays correct status badge', () => {
    render(<ProjectCard {...mockProject} />)
    expect(screen.getByText('进行中')).toBeInTheDocument()
  })

  it('calculates progress correctly for presale projects', () => {
    render(<ProjectCard {...mockProject} />)
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('50/100')).toBeInTheDocument()
  })

  it('handles support button click', async () => {
    const handleSupport = jest.fn()
    const user = userEvent.setup()
    
    render(<ProjectCard {...mockProject} onSupport={handleSupport} />)
    
    await user.click(screen.getByText('立即支持'))
    expect(handleSupport).toHaveBeenCalledWith('project-1')
  })

  it('handles view button click', async () => {
    const handleView = jest.fn()
    const user = userEvent.setup()
    
    render(<ProjectCard {...mockProject} onView={handleView} />)
    
    await user.click(screen.getByText('查看详情'))
    expect(handleView).toHaveBeenCalledWith('project-1')
  })

  it('disables support button when project is not active', () => {
    render(<ProjectCard {...mockProject} status="completed" />)
    const supportButton = screen.getByText('立即支持')
    expect(supportButton).toBeDisabled()
  })

  it('disables support button when deadline is passed', () => {
    const pastDeadline = new Date('2020-01-01')
    render(<ProjectCard {...mockProject} deadline={pastDeadline} />)
    const supportButton = screen.getByText('立即支持')
    expect(supportButton).toBeDisabled()
  })

  it('renders event project correctly', () => {
    const eventProject = {
      ...mockProject,
      projectType: 'event' as const,
      targetAmount: 5000,
      currentAmount: 2500,
    }
    
    render(<ProjectCard {...eventProject} />)
    expect(screen.getByText('🎉 活动')).toBeInTheDocument()
    expect(screen.getByText('购买门票')).toBeInTheDocument()
    expect(screen.getByText('¥2,500.00')).toBeInTheDocument()
  })
})
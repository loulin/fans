import { cn, formatCurrency, formatDate, formatDateTime } from '../lib/utils'

describe('utils', () => {
  describe('cn', () => {
    it('merges class names correctly', () => {
      expect(cn('px-2 py-1', 'bg-red-500')).toBe('px-2 py-1 bg-red-500')
    })

    it('handles conditional classes', () => {
      expect(cn('px-2', true && 'py-1', false && 'bg-red-500')).toBe('px-2 py-1')
    })

    it('handles Tailwind conflicts', () => {
      expect(cn('px-2 px-4')).toBe('px-4')
    })
  })

  describe('formatCurrency', () => {
    it('formats CNY currency correctly', () => {
      expect(formatCurrency(199)).toBe('¥199.00')
      expect(formatCurrency(1999.99)).toBe('¥1,999.99')
    })

    it('handles different currencies', () => {
      expect(formatCurrency(199, 'USD')).toBe('US$199.00')
    })

    it('handles zero and negative values', () => {
      expect(formatCurrency(0)).toBe('¥0.00')
      expect(formatCurrency(-199)).toBe('-¥199.00')
    })
  })

  describe('formatDate', () => {
    it('formats Date objects correctly', () => {
      const date = new Date('2024-12-31')
      const formatted = formatDate(date)
      expect(formatted).toMatch(/2024年12月31日/)
    })

    it('formats date strings correctly', () => {
      const formatted = formatDate('2024-12-31')
      expect(formatted).toMatch(/2024年12月31日/)
    })
  })

  describe('formatDateTime', () => {
    it('formats Date objects with time correctly', () => {
      const date = new Date('2024-12-31T15:30:00')
      const formatted = formatDateTime(date)
      expect(formatted).toMatch(/2024年12月31日.*15:30/)
    })

    it('formats date strings with time correctly', () => {
      const formatted = formatDateTime('2024-12-31T15:30:00')
      expect(formatted).toMatch(/2024年12月31日.*15:30/)
    })
  })
})
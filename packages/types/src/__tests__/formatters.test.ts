import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatDate,
  formatTime,
  formatDateTime,
  formatRelativeTime,
  formatFileSize,
  formatPhoneNumber,
  formatIdCard,
  formatBankCard,
  formatAddress,
  formatProgress,
  formatOrderNumber,
  formatRating,
  formatSocialPlatform,
  formatProjectStatus,
  formatOrderStatus,
  formatPaymentMethod,
  formatSupplierType,
  truncateText,
  capitalize,
  camelToKebab,
  kebabToCamel,
} from '../utils/formatters';

describe('Formatters Utils', () => {
  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      expect(formatCurrency(1234.56)).toBe('¥1,234.56');
      expect(formatCurrency(1234.56, 'USD', 'en-US')).toBe('$1,234.56');
      expect(formatCurrency(0)).toBe('¥0.00');
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with thousand separators', () => {
      expect(formatNumber(1234567)).toBe('1,234,567');
      expect(formatNumber(1234.56)).toBe('1,234.56');
      expect(formatNumber(0)).toBe('0');
    });
  });

  describe('formatPercentage', () => {
    it('should format percentages correctly', () => {
      expect(formatPercentage(75.5)).toBe('75.5%');
      expect(formatPercentage(100)).toBe('100.0%');
      expect(formatPercentage(0)).toBe('0.0%');
    });
  });

  describe('formatDate', () => {
    const testDate = new Date('2024-01-15T10:30:00Z');

    it('should format dates in different formats', () => {
      expect(formatDate(testDate, 'short')).toBe('2024/01/15');
      expect(formatDate(testDate, 'medium')).toBe('2024年1月15日');
      expect(formatDate(testDate, 'long')).toBe('2024年1月15日');
    });

    it('should handle string dates', () => {
      expect(formatDate('2024-01-15', 'short')).toBe('2024/01/15');
    });
  });

  describe('formatTime', () => {
    const testDate = new Date('2024-01-15T10:30:00Z');

    it('should format time in 24h format', () => {
      expect(formatTime(testDate, '24h')).toBe('18:30');
    });

    it('should format time in 12h format', () => {
      expect(formatTime(testDate, '12h')).toBe('下午06:30');
    });
  });

  describe('formatFileSize', () => {
    it('should format file sizes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });
  });

  describe('formatPhoneNumber', () => {
    it('should format phone numbers with masking', () => {
      expect(formatPhoneNumber('13812345678', true)).toBe('138****5678');
    });

    it('should format phone numbers without masking', () => {
      expect(formatPhoneNumber('13812345678', false)).toBe('138 1234 5678');
    });

    it('should handle invalid phone numbers', () => {
      expect(formatPhoneNumber('123')).toBe('123');
      expect(formatPhoneNumber('')).toBe('');
    });
  });

  describe('formatIdCard', () => {
    it('should format ID cards with masking', () => {
      expect(formatIdCard('11010519491231002X', true)).toBe('110105********002X');
    });

    it('should format ID cards without masking', () => {
      expect(formatIdCard('11010519491231002X', false)).toBe('11010519491231002X');
    });

    it('should handle invalid ID cards', () => {
      expect(formatIdCard('123')).toBe('123');
    });
  });

  describe('formatBankCard', () => {
    it('should format bank cards with masking', () => {
      expect(formatBankCard('1234567890123456', true)).toBe('1234********3456');
    });

    it('should format bank cards without masking', () => {
      expect(formatBankCard('1234567890123456', false)).toBe('1234 5678 9012 3456');
    });
  });

  describe('formatAddress', () => {
    it('should format complete addresses', () => {
      const address = {
        province: '北京市',
        city: '北京市',
        district: '朝阳区',
        address: '某某街道123号'
      };
      expect(formatAddress(address)).toBe('北京市北京市朝阳区某某街道123号');
    });

    it('should handle partial addresses', () => {
      const address = {
        province: '北京市',
        address: '某某街道123号'
      };
      expect(formatAddress(address)).toBe('北京市某某街道123号');
    });
  });

  describe('formatProgress', () => {
    it('should format progress correctly', () => {
      expect(formatProgress(75, 100)).toBe('75.0%');
      expect(formatProgress(150, 100)).toBe('100.0%'); // 不超过100%
      expect(formatProgress(50, 0)).toBe('0%'); // 避免除零
    });
  });

  describe('formatOrderNumber', () => {
    it('should format order numbers with hyphens', () => {
      expect(formatOrderNumber('FC20240115001')).toBe('FC20-2401-1500-1');
      expect(formatOrderNumber('1234567890123456')).toBe('1234-5678-9012-3456');
    });
  });

  describe('formatRating', () => {
    it('should format ratings as stars', () => {
      expect(formatRating(4.5)).toBe('★★★★☆');
      expect(formatRating(5)).toBe('★★★★★');
      expect(formatRating(3)).toBe('★★★☆☆');
      expect(formatRating(0)).toBe('☆☆☆☆☆');
    });
  });

  describe('formatSocialPlatform', () => {
    it('should format social platform names', () => {
      expect(formatSocialPlatform('weibo')).toBe('微博');
      expect(formatSocialPlatform('wechat')).toBe('微信');
      expect(formatSocialPlatform('instagram')).toBe('Instagram');
      expect(formatSocialPlatform('unknown')).toBe('unknown');
    });
  });

  describe('formatProjectStatus', () => {
    it('should format project status', () => {
      expect(formatProjectStatus('draft')).toBe('草稿');
      expect(formatProjectStatus('published')).toBe('已发布');
      expect(formatProjectStatus('active')).toBe('进行中');
      expect(formatProjectStatus('success')).toBe('成功');
      expect(formatProjectStatus('unknown')).toBe('unknown');
    });
  });

  describe('formatOrderStatus', () => {
    it('should format order status', () => {
      expect(formatOrderStatus('pending')).toBe('待支付');
      expect(formatOrderStatus('paid')).toBe('已支付');
      expect(formatOrderStatus('shipped')).toBe('已发货');
      expect(formatOrderStatus('delivered')).toBe('已送达');
      expect(formatOrderStatus('unknown')).toBe('unknown');
    });
  });

  describe('formatPaymentMethod', () => {
    it('should format payment methods', () => {
      expect(formatPaymentMethod('alipay')).toBe('支付宝');
      expect(formatPaymentMethod('wechat')).toBe('微信支付');
      expect(formatPaymentMethod('bank_card')).toBe('银行卡');
      expect(formatPaymentMethod('unknown')).toBe('unknown');
    });
  });

  describe('formatSupplierType', () => {
    it('should format supplier types', () => {
      expect(formatSupplierType('designer')).toBe('设计师');
      expect(formatSupplierType('manufacturer')).toBe('生产商');
      expect(formatSupplierType('venue')).toBe('场地方');
      expect(formatSupplierType('unknown')).toBe('unknown');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      expect(truncateText('这是一个很长的文本内容', 10)).toBe('这是一个很长的...');
      expect(truncateText('短文本', 10)).toBe('短文本');
    });

    it('should use custom suffix', () => {
      expect(truncateText('这是一个很长的文本内容', 10, '…')).toBe('这是一个很长的文本…');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('WORLD')).toBe('World');
      expect(capitalize('hELLO wORLD')).toBe('Hello world');
    });
  });

  describe('camelToKebab', () => {
    it('should convert camelCase to kebab-case', () => {
      expect(camelToKebab('camelCase')).toBe('camel-case');
      expect(camelToKebab('XMLHttpRequest')).toBe('-x-m-l-http-request');
      expect(camelToKebab('iPhone')).toBe('i-phone');
    });
  });

  describe('kebabToCamel', () => {
    it('should convert kebab-case to camelCase', () => {
      expect(kebabToCamel('kebab-case')).toBe('kebabCase');
      expect(kebabToCamel('xml-http-request')).toBe('xmlHttpRequest');
      expect(kebabToCamel('i-phone')).toBe('iPhone');
    });
  });
});
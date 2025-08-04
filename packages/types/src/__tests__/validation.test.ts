import {
  validateChinesePhone,
  validateChineseIdCard,
  validateEmail,
  validateUrl,
  validatePrice,
  validateDateRange,
  validateFileSize,
  validateFileType,
  CommonSchemas,
  BusinessValidators,
  DataSanitizers,
  IMAGE_MIME_TYPES,
  DOCUMENT_MIME_TYPES,
} from '../utils/validation';

describe('Validation Utils', () => {
  describe('validateChinesePhone', () => {
    it('should validate correct Chinese phone numbers', () => {
      expect(validateChinesePhone('13812345678')).toBe(true);
      expect(validateChinesePhone('15987654321')).toBe(true);
      expect(validateChinesePhone('18666666666')).toBe(true);
    });

    it('should reject invalid Chinese phone numbers', () => {
      expect(validateChinesePhone('12812345678')).toBe(false); // 不以1开头
      expect(validateChinesePhone('1381234567')).toBe(false); // 少于11位
      expect(validateChinesePhone('138123456789')).toBe(false); // 多于11位
      expect(validateChinesePhone('1281234567a')).toBe(false); // 包含字母
    });
  });

  describe('validateChineseIdCard', () => {
    it('should validate correct Chinese ID card numbers', () => {
      // 使用测试用的身份证号码（这些是虚拟的但符合校验规则的号码）
      expect(validateChineseIdCard('11010519491231002X')).toBe(true);
    });

    it('should reject invalid Chinese ID card numbers', () => {
      expect(validateChineseIdCard('11010519491231002')).toBe(false); // 少于18位
      expect(validateChineseIdCard('110105194912310021234')).toBe(false); // 多于18位
      expect(validateChineseIdCard('11010519491231002Y')).toBe(false); // 无效校验位
    });
  });

  describe('validateEmail', () => {
    it('should validate correct email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validateEmail('user+tag@example.org')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('test@.com')).toBe(false);
    });
  });

  describe('validateUrl', () => {
    it('should validate correct URLs', () => {
      expect(validateUrl('https://example.com')).toBe(true);
      expect(validateUrl('http://localhost:3000')).toBe(true);
      expect(validateUrl('https://sub.domain.com/path?query=1')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(validateUrl('not-a-url')).toBe(false);
      expect(validateUrl('http://')).toBe(false);
      expect(validateUrl('//example.com')).toBe(false);
    });
  });

  describe('validatePrice', () => {
    it('should validate correct prices', () => {
      expect(validatePrice(0)).toBe(true);
      expect(validatePrice(10.99)).toBe(true);
      expect(validatePrice(100)).toBe(true);
    });

    it('should reject invalid prices', () => {
      expect(validatePrice(-1)).toBe(false);
      expect(validatePrice(10.999)).toBe(false); // 超过两位小数
      expect(validatePrice(Infinity)).toBe(false);
      expect(validatePrice(NaN)).toBe(false);
    });
  });

  describe('validateDateRange', () => {
    it('should validate correct date ranges', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 明天
      const laterFuture = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 后天
      
      expect(validateDateRange(future, laterFuture)).toBe(true);
    });

    it('should reject invalid date ranges', () => {
      const now = new Date();
      const past = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 昨天
      const future = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 明天
      
      expect(validateDateRange(future, past)).toBe(false); // 结束时间早于开始时间
      expect(validateDateRange(past, future)).toBe(false); // 开始时间在过去
    });
  });

  describe('validateFileSize', () => {
    it('should validate correct file sizes', () => {
      expect(validateFileSize(1024)).toBe(true); // 1KB
      expect(validateFileSize(1024 * 1024)).toBe(true); // 1MB
      expect(validateFileSize(5 * 1024 * 1024)).toBe(true); // 5MB
    });

    it('should reject invalid file sizes', () => {
      expect(validateFileSize(0)).toBe(false);
      expect(validateFileSize(-1)).toBe(false);
      expect(validateFileSize(20 * 1024 * 1024)).toBe(false); // 超过默认10MB限制
    });
  });

  describe('validateFileType', () => {
    it('should validate allowed file types', () => {
      expect(validateFileType('image/jpeg', IMAGE_MIME_TYPES)).toBe(true);
      expect(validateFileType('application/pdf', DOCUMENT_MIME_TYPES)).toBe(true);
    });

    it('should reject disallowed file types', () => {
      expect(validateFileType('application/exe', IMAGE_MIME_TYPES)).toBe(false);
      expect(validateFileType('video/mp4', DOCUMENT_MIME_TYPES)).toBe(false);
    });
  });

  describe('CommonSchemas', () => {
    it('should validate Chinese phone with schema', () => {
      expect(CommonSchemas.chinesePhone.safeParse('13812345678').success).toBe(true);
      expect(CommonSchemas.chinesePhone.safeParse('12812345678').success).toBe(false);
    });

    it('should validate email with schema', () => {
      expect(CommonSchemas.email.safeParse('test@example.com').success).toBe(true);
      expect(CommonSchemas.email.safeParse('invalid-email').success).toBe(false);
    });

    it('should validate price with schema', () => {
      expect(CommonSchemas.price.safeParse(10.99).success).toBe(true);
      expect(CommonSchemas.price.safeParse(-1).success).toBe(false);
    });
  });

  describe('BusinessValidators', () => {
    it('should validate project title', () => {
      expect(BusinessValidators.validateProjectTitle('这是一个有效的项目标题')).toBe(true);
      expect(BusinessValidators.validateProjectTitle('短')).toBe(false); // 太短
      expect(BusinessValidators.validateProjectTitle(' 以空格开头')).toBe(false);
    });

    it('should validate presale target', () => {
      expect(BusinessValidators.validatePresaleTarget(100)).toBe(true);
      expect(BusinessValidators.validatePresaleTarget(5)).toBe(false); // 低于最小值
      expect(BusinessValidators.validatePresaleTarget(20000)).toBe(false); // 高于最大值
    });

    it('should validate deadline', () => {
      const validDeadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000); // 10天后
      const invalidDeadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // 5天后
      
      expect(BusinessValidators.validateDeadline(validDeadline)).toBe(true);
      expect(BusinessValidators.validateDeadline(invalidDeadline)).toBe(false);
    });
  });

  describe('DataSanitizers', () => {
    it('should sanitize strings', () => {
      expect(DataSanitizers.sanitizeString('  test  ')).toBe('test');
      expect(DataSanitizers.sanitizeString('')).toBeUndefined();
      expect(DataSanitizers.sanitizeString('   ')).toBeUndefined();
    });

    it('should sanitize prices', () => {
      expect(DataSanitizers.sanitizePrice(10.999)).toBe(11);
      expect(DataSanitizers.sanitizePrice(10.994)).toBe(10.99);
    });

    it('should sanitize phone numbers', () => {
      expect(DataSanitizers.sanitizePhone('138-1234-5678')).toBe('13812345678');
      expect(DataSanitizers.sanitizePhone('+86 138 1234 5678')).toBe('8613812345678');
    });

    it('should sanitize HTML', () => {
      expect(DataSanitizers.sanitizeHtml('<p>Hello <b>World</b></p>')).toBe('Hello World');
      expect(DataSanitizers.sanitizeHtml('<script>alert("xss")</script>Safe text')).toBe('alert("xss")Safe text');
    });

    it('should sanitize URLs', () => {
      expect(DataSanitizers.sanitizeUrl('example.com')).toBe('https://example.com');
      expect(DataSanitizers.sanitizeUrl('http://example.com')).toBe('http://example.com');
      expect(DataSanitizers.sanitizeUrl('https://example.com')).toBe('https://example.com');
    });
  });
});
import { z } from 'zod';

// 通用验证工具函数

// 中国手机号验证
export const validateChinesePhone = (phone: string): boolean => {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
};

// 身份证号验证
export const validateChineseIdCard = (idCard: string): boolean => {
  const idCardRegex = /^\d{17}[\dX]$/;
  if (!idCardRegex.test(idCard)) return false;
  
  // 验证校验位
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
  
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(idCard[i]) * weights[i];
  }
  
  const checkCode = checkCodes[sum % 11];
  return checkCode === idCard[17];
};

// 邮箱验证
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// URL验证
export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// 价格验证（支持两位小数）
export const validatePrice = (price: number): boolean => {
  return price >= 0 && Number.isFinite(price) && 
         Math.round(price * 100) === price * 100;
};

// 日期范围验证
export const validateDateRange = (startDate: Date, endDate: Date): boolean => {
  return startDate < endDate && startDate >= new Date();
};

// 文件大小验证（字节）
export const validateFileSize = (size: number, maxSize: number = 10 * 1024 * 1024): boolean => {
  return size > 0 && size <= maxSize;
};

// 文件类型验证
export const validateFileType = (mimeType: string, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(mimeType);
};

// 图片文件类型
export const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml'
];

// 文档文件类型
export const DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain'
];

// 视频文件类型
export const VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/mpeg',
  'video/quicktime',
  'video/x-msvideo'
];

// 常用验证模式
export const CommonSchemas = {
  // 中国手机号
  chinesePhone: z.string().refine(validateChinesePhone, {
    message: '请输入有效的中国手机号'
  }),
  
  // 身份证号
  chineseIdCard: z.string().refine(validateChineseIdCard, {
    message: '请输入有效的身份证号'
  }),
  
  // 邮箱
  email: z.string().email('请输入有效的邮箱地址'),
  
  // URL
  url: z.string().refine(validateUrl, {
    message: '请输入有效的URL'
  }),
  
  // 价格
  price: z.number().refine(validatePrice, {
    message: '价格必须为非负数且最多两位小数'
  }),
  
  // 正整数
  positiveInteger: z.number().int().positive('必须为正整数'),
  
  // 非负整数
  nonNegativeInteger: z.number().int().min(0, '必须为非负整数'),
  
  // 百分比（0-100）
  percentage: z.number().min(0).max(100, '百分比必须在0-100之间'),
  
  // 评分（1-5）
  rating: z.number().min(1).max(5, '评分必须在1-5之间'),
  
  // 中文姓名
  chineseName: z.string()
    .min(2, '姓名至少2个字符')
    .max(10, '姓名最多10个字符')
    .regex(/^[\u4e00-\u9fa5]+$/, '姓名只能包含中文字符'),
  
  // 密码强度
  strongPassword: z.string()
    .min(8, '密码至少8位')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
           '密码必须包含大小写字母、数字和特殊字符'),
  
  // 颜色代码
  hexColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, '请输入有效的颜色代码'),
  
  // 邮政编码
  postalCode: z.string().regex(/^\d{6}$/, '请输入6位邮政编码'),
  
  // 银行卡号
  bankCardNumber: z.string()
    .regex(/^\d{16,19}$/, '银行卡号必须为16-19位数字')
    .refine((cardNumber) => {
      // Luhn算法验证
      let sum = 0;
      let isEven = false;
      
      for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);
        
        if (isEven) {
          digit *= 2;
          if (digit > 9) {
            digit -= 9;
          }
        }
        
        sum += digit;
        isEven = !isEven;
      }
      
      return sum % 10 === 0;
    }, '请输入有效的银行卡号'),
};

// 业务验证函数
export const BusinessValidators = {
  // 验证项目标题
  validateProjectTitle: (title: string): boolean => {
    return title.length >= 5 && title.length <= 100 && 
           !/^\s|\s$/.test(title); // 不能以空格开头或结尾
  },
  
  // 验证预售目标数量
  validatePresaleTarget: (quantity: number, minQuantity = 10, maxQuantity = 10000): boolean => {
    return quantity >= minQuantity && quantity <= maxQuantity;
  },
  
  // 验证活动容量
  validateEventCapacity: (capacity: number, minCapacity = 5, maxCapacity = 1000): boolean => {
    return capacity >= minCapacity && capacity <= maxCapacity;
  },
  
  // 验证截止日期（至少7天后）
  validateDeadline: (deadline: Date, minDays = 7): boolean => {
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + minDays);
    return deadline >= minDate;
  },
  
  // 验证粉丝数量
  validateFanbaseSize: (size: number): boolean => {
    return size >= 0 && size <= 10000000; // 最多1000万粉丝
  },
  
  // 验证订单数量
  validateOrderQuantity: (quantity: number, maxQuantity: number): boolean => {
    return quantity > 0 && quantity <= maxQuantity;
  },
  
  // 验证退款金额
  validateRefundAmount: (refundAmount: number, orderAmount: number): boolean => {
    return refundAmount > 0 && refundAmount <= orderAmount;
  },
  
  // 验证供应商评分
  validateSupplierRating: (rating: number): boolean => {
    return rating >= 1 && rating <= 5 && rating % 0.5 === 0; // 支持0.5分间隔
  },
};

// 数据清理函数
export const DataSanitizers = {
  // 清理字符串（去除首尾空格，转换空字符串为undefined）
  sanitizeString: (str: string | undefined): string | undefined => {
    if (!str) return undefined;
    const trimmed = str.trim();
    return trimmed === '' ? undefined : trimmed;
  },
  
  // 清理价格（保留两位小数）
  sanitizePrice: (price: number): number => {
    return Math.round(price * 100) / 100;
  },
  
  // 清理手机号（移除所有非数字字符）
  sanitizePhone: (phone: string): string => {
    return phone.replace(/\D/g, '');
  },
  
  // 清理HTML标签
  sanitizeHtml: (html: string): string => {
    return html.replace(/<[^>]*>/g, '');
  },
  
  // 清理URL（确保协议）
  sanitizeUrl: (url: string): string => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  },
};

// 错误消息常量
export const ValidationMessages = {
  REQUIRED: '此字段为必填项',
  INVALID_EMAIL: '请输入有效的邮箱地址',
  INVALID_PHONE: '请输入有效的手机号',
  INVALID_ID_CARD: '请输入有效的身份证号',
  INVALID_URL: '请输入有效的URL',
  INVALID_PRICE: '请输入有效的价格',
  INVALID_DATE: '请输入有效的日期',
  INVALID_FILE_SIZE: '文件大小超出限制',
  INVALID_FILE_TYPE: '不支持的文件类型',
  PASSWORD_TOO_WEAK: '密码强度不够',
  TITLE_TOO_SHORT: '标题至少5个字符',
  TITLE_TOO_LONG: '标题最多100个字符',
  DESCRIPTION_TOO_SHORT: '描述至少10个字符',
  DESCRIPTION_TOO_LONG: '描述最多2000个字符',
  QUANTITY_OUT_OF_RANGE: '数量超出允许范围',
  DEADLINE_TOO_SOON: '截止日期至少7天后',
  AMOUNT_INVALID: '金额无效',
  RATING_INVALID: '评分必须在1-5之间',
};
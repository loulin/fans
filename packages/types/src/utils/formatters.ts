// 格式化工具函数

// 货币格式化
export const formatCurrency = (
  amount: number, 
  currency = 'CNY', 
  locale = 'zh-CN'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// 数字格式化（千分位分隔符）
export const formatNumber = (
  num: number, 
  locale = 'zh-CN',
  options?: Intl.NumberFormatOptions
): string => {
  return new Intl.NumberFormat(locale, options).format(num);
};

// 百分比格式化
export const formatPercentage = (
  value: number, 
  decimals = 1,
  locale = 'zh-CN'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
};

// 日期格式化
export const formatDate = (
  date: Date | string, 
  format: 'short' | 'medium' | 'long' | 'full' = 'medium',
  locale = 'zh-CN'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const optionsMap: Record<string, Intl.DateTimeFormatOptions> = {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    medium: { year: 'numeric', month: 'short', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric' },
    full: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
  };
  
  const options = optionsMap[format];
  return new Intl.DateTimeFormat(locale, options).format(dateObj);
};

// 时间格式化
export const formatTime = (
  date: Date | string,
  format: '12h' | '24h' = '24h',
  locale = 'zh-CN'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: format === '12h',
  };
  
  return new Intl.DateTimeFormat(locale, options).format(dateObj);
};

// 日期时间格式化
export const formatDateTime = (
  date: Date | string,
  dateFormat: 'short' | 'medium' | 'long' = 'medium',
  timeFormat: '12h' | '24h' = '24h',
  locale = 'zh-CN'
): string => {
  const formattedDate = formatDate(date, dateFormat, locale);
  const formattedTime = formatTime(date, timeFormat, locale);
  return `${formattedDate} ${formattedTime}`;
};

// 相对时间格式化（如：2小时前）
export const formatRelativeTime = (
  date: Date | string,
  locale = 'zh-CN'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
  
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  
  if (diffInSeconds < 60) {
    return rtf.format(-diffInSeconds, 'second');
  } else if (diffInSeconds < 3600) {
    return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
  } else if (diffInSeconds < 86400) {
    return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
  } else if (diffInSeconds < 2592000) {
    return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
  } else if (diffInSeconds < 31536000) {
    return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
  } else {
    return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
  }
};

// 文件大小格式化
export const formatFileSize = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// 手机号格式化（隐藏中间4位）
export const formatPhoneNumber = (phone: string, mask = true): string => {
  if (!phone || phone.length !== 11) return phone;
  
  if (mask) {
    return `${phone.slice(0, 3)}****${phone.slice(7)}`;
  }
  
  return `${phone.slice(0, 3)} ${phone.slice(3, 7)} ${phone.slice(7)}`;
};

// 身份证号格式化（隐藏中间部分）
export const formatIdCard = (idCard: string, mask = true): string => {
  if (!idCard || idCard.length !== 18) return idCard;
  
  if (mask) {
    return `${idCard.slice(0, 6)}********${idCard.slice(14)}`;
  }
  
  return idCard;
};

// 银行卡号格式化
export const formatBankCard = (cardNumber: string, mask = true): string => {
  if (!cardNumber) return cardNumber;
  
  if (mask) {
    const visibleStart = cardNumber.slice(0, 4);
    const visibleEnd = cardNumber.slice(-4);
    const maskedMiddle = '*'.repeat(cardNumber.length - 8);
    return `${visibleStart}${maskedMiddle}${visibleEnd}`;
  }
  
  // 每4位添加空格
  return cardNumber.replace(/(.{4})/g, '$1 ').trim();
};

// 地址格式化
export const formatAddress = (address: {
  province?: string;
  city?: string;
  district?: string;
  address?: string;
}): string => {
  const parts = [address.province, address.city, address.district, address.address]
    .filter(Boolean);
  return parts.join('');
};

// 项目进度格式化
export const formatProgress = (current: number, target: number): string => {
  if (target === 0) return '0%';
  const percentage = Math.min((current / target) * 100, 100);
  return `${percentage.toFixed(1)}%`;
};

// 订单号格式化
export const formatOrderNumber = (orderNumber: string): string => {
  if (!orderNumber) return orderNumber;
  // 每4位添加连字符
  const formatted = orderNumber.replace(/(.{4})/g, '$1-');
  // 移除末尾的连字符
  return formatted.endsWith('-') ? formatted.slice(0, -1) : formatted;
};

// 评分格式化（星级显示）
export const formatRating = (rating: number, maxRating = 5): string => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxRating - fullStars - (hasHalfStar ? 1 : 0);
  
  return '★'.repeat(fullStars) + 
         (hasHalfStar ? '☆' : '') + 
         '☆'.repeat(emptyStars);
};

// 社交媒体平台名称格式化
export const formatSocialPlatform = (platform: string): string => {
  const platformNames: Record<string, string> = {
    weibo: '微博',
    wechat: '微信',
    douyin: '抖音',
    xiaohongshu: '小红书',
    bilibili: 'B站',
    instagram: 'Instagram',
    twitter: 'Twitter',
    facebook: 'Facebook',
    youtube: 'YouTube',
    tiktok: 'TikTok',
  };
  
  return platformNames[platform.toLowerCase()] || platform;
};

// 项目状态格式化
export const formatProjectStatus = (status: string): string => {
  const statusNames: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    active: '进行中',
    success: '成功',
    failed: '失败',
    cancelled: '已取消',
  };
  
  return statusNames[status] || status;
};

// 订单状态格式化
export const formatOrderStatus = (status: string): string => {
  const statusNames: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    confirmed: '已确认',
    processing: '处理中',
    shipped: '已发货',
    delivered: '已送达',
    cancelled: '已取消',
    refunded: '已退款',
  };
  
  return statusNames[status] || status;
};

// 支付方式格式化
export const formatPaymentMethod = (method: string): string => {
  const methodNames: Record<string, string> = {
    alipay: '支付宝',
    wechat: '微信支付',
    bank_card: '银行卡',
    balance: '余额支付',
  };
  
  return methodNames[method] || method;
};

// 供应商类型格式化
export const formatSupplierType = (type: string): string => {
  const typeNames: Record<string, string> = {
    designer: '设计师',
    manufacturer: '生产商',
    venue: '场地方',
    logistics: '物流商',
    printing: '印刷商',
  };
  
  return typeNames[type] || type;
};

// 时间段格式化
export const formatTimeRange = (startTime: string, endTime: string): string => {
  return `${startTime} - ${endTime}`;
};

// 容量格式化
export const formatCapacity = (current: number, max: number): string => {
  return `${current}/${max}`;
};

// 价格区间格式化
export const formatPriceRange = (min: number, max: number, currency = 'CNY'): string => {
  if (min === max) {
    return formatCurrency(min, currency);
  }
  return `${formatCurrency(min, currency)} - ${formatCurrency(max, currency)}`;
};

// 截断文本
export const truncateText = (text: string, maxLength: number, suffix = '...'): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - suffix.length) + suffix;
};

// 首字母大写
export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// 驼峰转换为短横线分隔
export const camelToKebab = (str: string): string => {
  return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
};

// 短横线分隔转换为驼峰
export const kebabToCamel = (str: string): string => {
  return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
};
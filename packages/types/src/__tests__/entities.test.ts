import {
  UserType,
  UserStatus,
  CreatorVerificationStatus,
  isCreator,
  isFan,
  isAdmin,
  UserProfileSchema,
  CreatorApplicationSchema,
} from '../entities/user';

import {
  ProjectType,
  ProjectStatus,
  ProductType,
  isPresaleProject,
  isEventProject,
  calculateProjectProgress,
  isProjectActive,
  getProjectTimeRemaining,
  CreatePresaleProjectSchema,
  CreateEventProjectSchema,
} from '../entities/project';

import {
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
  FulfillmentStatus,
  TicketStatus,
  calculateOrderTotal,
  canCancelOrder,
  canRefundOrder,
  isOrderCompleted,
  generateOrderNumber,
  generateTicketNumber,
} from '../entities/order';

import {
  SupplierType,
  SupplierStatus,
  ProductionOrderStatus,
  calculateSupplierRating,
  isSupplierAvailable,
  matchSupplierCapabilities,
} from '../entities/supplier';

describe('Entity Types and Utils', () => {
  describe('User Entity', () => {
    const mockUserProfile = {
      id: 'user-123',
      email: 'test@example.com',
      displayName: '测试用户',
      userType: UserType.CREATOR,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should identify creator users', () => {
      expect(isCreator(mockUserProfile)).toBe(true);
      expect(isFan({ ...mockUserProfile, userType: UserType.FAN })).toBe(true);
      expect(isAdmin({ ...mockUserProfile, userType: UserType.ADMIN })).toBe(true);
    });

    it('should validate user profile schema', () => {
      const validProfile = {
        displayName: '测试用户',
        bio: '这是一个测试用户的简介',
        phone: '13812345678',
      };

      const result = UserProfileSchema.safeParse(validProfile);
      expect(result.success).toBe(true);
    });

    it('should validate creator application schema', () => {
      const validApplication = {
        personalInfo: {
          realName: '张三',
          idNumber: '11010519491231002X',
          phone: '13812345678',
          address: '北京市朝阳区某某街道123号',
        },
        fanbaseSize: 5000,
        creationFields: ['插画', '设计'],
        socialLinks: [
          {
            platform: 'weibo',
            url: 'https://weibo.com/test',
            verified: false,
          },
        ],
        applicationReason: '我希望通过平台为粉丝提供更好的创作内容和周边产品。',
      };

      const result = CreatorApplicationSchema.safeParse(validApplication);
      expect(result.success).toBe(true);
    });
  });

  describe('Project Entity', () => {
    const mockPresaleProject = {
      id: 'project-123',
      creatorId: 'creator-123',
      projectType: ProjectType.PRESALE,
      title: '限定款卫衣预售',
      description: '这是一个测试预售项目',
      targetQuantity: 100,
      currentQuantity: 75,
      unitPrice: 199.99,
      currentAmount: 14999.25,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: ProjectStatus.ACTIVE,
      metadata: {},
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockEventProject = {
      ...mockPresaleProject,
      projectType: ProjectType.EVENT,
    };

    it('should identify project types', () => {
      expect(isPresaleProject(mockPresaleProject)).toBe(true);
      expect(isEventProject(mockEventProject)).toBe(true);
      expect(isPresaleProject(mockEventProject)).toBe(false);
    });

    it('should calculate project progress', () => {
      expect(calculateProjectProgress(mockPresaleProject)).toBe(75);
      
      const overTargetProject = { ...mockPresaleProject, currentQuantity: 150 };
      expect(calculateProjectProgress(overTargetProject)).toBe(100);
    });

    it('should check if project is active', () => {
      expect(isProjectActive(mockPresaleProject)).toBe(true);
      
      const expiredProject = {
        ...mockPresaleProject,
        deadline: new Date(Date.now() - 24 * 60 * 60 * 1000),
      };
      expect(isProjectActive(expiredProject)).toBe(false);
    });

    it('should calculate time remaining', () => {
      const timeRemaining = getProjectTimeRemaining(mockPresaleProject);
      expect(timeRemaining).toBeGreaterThan(0);
      
      const expiredProject = {
        ...mockPresaleProject,
        deadline: new Date(Date.now() - 24 * 60 * 60 * 1000),
      };
      expect(getProjectTimeRemaining(expiredProject)).toBe(0);
    });

    it('should validate presale project schema', () => {
      const validPresaleProject = {
        title: '限定款卫衣预售',
        description: '这是一个高质量的卫衣预售项目，采用优质面料制作。',
        productType: ProductType.HOODIE,
        targetQuantity: 100,
        unitPrice: 199.99,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        specifications: [
          {
            name: '尺寸',
            options: ['S', 'M', 'L', 'XL'],
            required: true,
          },
        ],
        estimatedDelivery: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        shippingInfo: {
          shippingFee: 15,
          supportedRegions: ['北京', '上海', '广州'],
          estimatedDays: 7,
        },
      };

      const result = CreatePresaleProjectSchema.safeParse(validPresaleProject);
      expect(result.success).toBe(true);
    });
  });

  describe('Order Entity', () => {
    const mockOrderItems = [
      {
        id: 'item-1',
        projectId: 'project-123',
        quantity: 2,
        unitPrice: 199.99,
        totalPrice: 399.98,
      },
      {
        id: 'item-2',
        projectId: 'project-123',
        quantity: 1,
        unitPrice: 99.99,
        totalPrice: 99.99,
      },
    ];

    const mockOrder = {
      id: 'order-123',
      projectId: 'project-123',
      userId: 'user-123',
      orderNumber: 'FC20240115001',
      orderType: 'presale' as const,
      items: mockOrderItems,
      subtotal: 499.97,
      shippingFee: 15,
      discountAmount: 0,
      totalAmount: 514.97,
      currency: 'CNY',
      paymentStatus: PaymentStatus.SUCCESS,
      paymentMethod: PaymentMethod.ALIPAY,
      fulfillmentStatus: FulfillmentStatus.PENDING,
      status: OrderStatus.PAID,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should calculate order total', () => {
      const total = calculateOrderTotal(mockOrderItems, 15, 0);
      expect(total).toBe(514.97);
      
      const totalWithDiscount = calculateOrderTotal(mockOrderItems, 15, 50);
      expect(totalWithDiscount).toBe(464.97);
    });

    it('should check if order can be cancelled', () => {
      // 已支付的订单可以取消，但已确认的不能取消
      expect(canCancelOrder(mockOrder)).toBe(true); 
      
      const pendingOrder = { ...mockOrder, status: OrderStatus.PENDING };
      expect(canCancelOrder(pendingOrder)).toBe(true);
      
      const confirmedOrder = { ...mockOrder, status: OrderStatus.CONFIRMED };
      expect(canCancelOrder(confirmedOrder)).toBe(false);
    });

    it('should check if order can be refunded', () => {
      expect(canRefundOrder(mockOrder)).toBe(true);
      
      const deliveredOrder = { ...mockOrder, status: OrderStatus.DELIVERED };
      expect(canRefundOrder(deliveredOrder)).toBe(false);
    });

    it('should check if order is completed', () => {
      expect(isOrderCompleted(mockOrder)).toBe(false);
      
      const deliveredOrder = { ...mockOrder, status: OrderStatus.DELIVERED };
      expect(isOrderCompleted(deliveredOrder)).toBe(true);
    });

    it('should generate order numbers', () => {
      const orderNumber = generateOrderNumber();
      expect(orderNumber).toMatch(/^FC\d{8}[A-Z0-9]{6}$/);
    });

    it('should generate ticket numbers', () => {
      const ticketNumber = generateTicketNumber();
      expect(ticketNumber).toMatch(/^TK\d{6}[A-Z0-9]{4}$/);
    });
  });

  describe('Supplier Entity', () => {
    const mockSupplier = {
      id: 'supplier-123',
      name: '优质设计工作室',
      type: SupplierType.DESIGNER,
      description: '专业的设计服务提供商',
      contactInfo: {
        primaryContact: '张设计师',
        phone: '13812345678',
        email: 'designer@example.com',
      },
      address: {
        province: '北京市',
        city: '北京市',
        district: '朝阳区',
        address: '某某街道123号',
        postalCode: '100000',
      },
      capabilities: ['插画设计', '平面设计', 'UI设计'],
      specialties: ['卡通形象', '品牌设计'],
      certifications: ['ISO9001'],
      rating: 4.8,
      reviewCount: 156,
      status: SupplierStatus.ACTIVE,
      businessLicense: 'BL123456789',
      taxId: 'TAX123456789',
      bankInfo: {
        bankName: '中国银行',
        accountNumber: '1234567890123456',
        accountHolder: '优质设计工作室',
      },
      priceRange: {
        min: 500,
        max: 5000,
        currency: 'CNY',
        unit: '件',
      },
      leadTime: {
        min: 3,
        max: 7,
        unit: 'days' as const,
      },
      minimumOrder: {
        quantity: 1,
        unit: '件',
      },
      qualityStandards: ['ISO9001', '行业标准'],
      portfolios: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockReviews = [
      { rating: 5, qualityRating: 5, serviceRating: 5, deliveryRating: 5, priceRating: 4 },
      { rating: 4, qualityRating: 4, serviceRating: 4, deliveryRating: 4, priceRating: 4 },
      { rating: 5, qualityRating: 5, serviceRating: 5, deliveryRating: 5, priceRating: 5 },
    ] as any[];

    const mockRequirements = {
      type: SupplierType.DESIGNER,
      productType: '插画设计',
      quantity: 1,
      budget: { min: 1000, max: 3000 },
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      specifications: { style: '卡通', color: '彩色' },
    };

    it('should calculate supplier rating', () => {
      const rating = calculateSupplierRating(mockReviews);
      expect(rating).toBeCloseTo(4.7, 1);
      
      expect(calculateSupplierRating([])).toBe(0);
    });

    it('should check supplier availability', () => {
      expect(isSupplierAvailable(mockSupplier, mockRequirements)).toBe(true);
      
      const inactiveSupplier = { ...mockSupplier, status: SupplierStatus.INACTIVE };
      expect(isSupplierAvailable(inactiveSupplier, mockRequirements)).toBe(false);
      
      const wrongTypeSupplier = { ...mockSupplier, type: SupplierType.MANUFACTURER };
      expect(isSupplierAvailable(wrongTypeSupplier, mockRequirements)).toBe(false);
    });

    it('should match supplier capabilities', () => {
      const score = matchSupplierCapabilities(mockSupplier, mockRequirements);
      expect(score).toBeGreaterThan(70); // 应该有较高的匹配分数
      
      const wrongTypeSupplier = { ...mockSupplier, type: SupplierType.VENUE };
      const wrongTypeScore = matchSupplierCapabilities(wrongTypeSupplier, mockRequirements);
      expect(wrongTypeScore).toBeLessThan(score);
    });
  });
});
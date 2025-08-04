import { z } from 'zod';

// 用户类型枚举
export enum UserType {
  CREATOR = 'creator',
  FAN = 'fan',
  ADMIN = 'admin',
}

// 用户状态枚举
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending',
}

// 基础用户接口
export interface User {
  id: string;
  email: string;
  userType: UserType;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Casdoor 用户信息
export interface CasdoorUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  displayName?: string;
  createdTime: string;
  updatedTime: string;
}

// 用户个人资料
export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  phone?: string;
  bio?: string;
  userType: UserType;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 社交媒体链接
export interface SocialLink {
  platform: string;
  url: string;
  verified: boolean;
}

// 个人信息
export interface PersonalInfo {
  realName: string;
  idNumber: string;
  phone: string;
  address: string;
}

// 创作者扩展信息
export interface Creator extends UserProfile {
  displayName: string;
  bio: string;
  creationFields: string[];
  fanbaseSize: number;
  verificationStatus: CreatorVerificationStatus;
  socialLinks: SocialLink[];
  bankInfo?: BankInfo;
  rating?: number;
  totalProjects?: number;
  totalRevenue?: number;
}

// 创作者验证状态
export enum CreatorVerificationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

// 银行信息
export interface BankInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branchCode?: string;
}

// 粉丝扩展信息
export interface Fan extends UserProfile {
  preferences: string[];
  followedCreators: string[];
  totalSpent?: number;
  membershipLevel?: MembershipLevel;
}

// 会员等级
export enum MembershipLevel {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum',
}

// 创作者申请
export interface CreatorApplication {
  id: string;
  userId: string;
  personalInfo: PersonalInfo;
  portfolios: MediaFile[];
  fanbaseSize: number;
  creationFields: string[];
  socialLinks: SocialLink[];
  applicationReason: string;
  status: CreatorVerificationStatus;
  reviewNotes?: string;
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
}

// 媒体文件
export interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  uploadedAt: Date;
}

// Zod 验证模式
export const UserProfileSchema = z.object({
  displayName: z.string().min(1).max(100),
  bio: z.string().max(500).optional(),
  phone: z.string().regex(/^1[3-9]\d{9}$/).optional(),
  avatar: z.string().url().optional(),
});

export const CreatorApplicationSchema = z.object({
  personalInfo: z.object({
    realName: z.string().min(1).max(50),
    idNumber: z.string().regex(/^\d{17}[\dX]$/),
    phone: z.string().regex(/^1[3-9]\d{9}$/),
    address: z.string().min(1).max(200),
  }),
  fanbaseSize: z.number().min(0),
  creationFields: z.array(z.string()).min(1).max(10),
  socialLinks: z.array(z.object({
    platform: z.string(),
    url: z.string().url(),
    verified: z.boolean().default(false),
  })),
  applicationReason: z.string().min(10).max(1000),
});

export const SocialLinkSchema = z.object({
  platform: z.string().min(1),
  url: z.string().url(),
  verified: z.boolean().default(false),
});

// 类型守卫
export const isCreator = (user: UserProfile): user is Creator => {
  return user.userType === UserType.CREATOR;
};

export const isFan = (user: UserProfile): user is Fan => {
  return user.userType === UserType.FAN;
};

export const isAdmin = (user: UserProfile): user is UserProfile => {
  return user.userType === UserType.ADMIN;
};
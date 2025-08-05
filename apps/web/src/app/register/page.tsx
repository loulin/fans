'use client'

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input, Label } from "@fan-creator/ui";
import { useAuth } from "@/hooks/useAuth";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: '' as 'creator' | 'fan' | '',
  });
  const [error, setError] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  const router = useRouter();
  const { register, registerWithCasdoor, isLoading } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('密码不匹配');
      return;
    }

    if (formData.password.length < 8) {
      setError('密码至少需要8位');
      return;
    }

    if (!formData.userType) {
      setError('请选择用户类型');
      return;
    }

    if (!agreedToTerms) {
      setError('请同意服务条款和隐私政策');
      return;
    }

    const result = await register({
      displayName: formData.displayName,
      email: formData.email,
      password: formData.password,
      userType: formData.userType,
    });
    
    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || '注册失败');
    }
  };

  const handleCasdoorRegister = () => {
    registerWithCasdoor();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">注册</h1>
        <p className="text-muted-foreground">
          创建您的账户以开始使用平台
        </p>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="displayName">显示名称</Label>
          <Input
            id="displayName"
            name="displayName"
            type="text"
            placeholder="请输入您的显示名称"
            value={formData.displayName}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Label htmlFor="email">邮箱</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="请输入您的邮箱"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="password">密码</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="请输入密码（至少8位）"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Label htmlFor="confirmPassword">确认密码</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Label htmlFor="userType">用户类型</Label>
          <select
            id="userType"
            name="userType"
            className="w-full px-3 py-2 border border-input rounded-md"
            value={formData.userType}
            onChange={handleChange}
            required
          >
            <option value="">请选择用户类型</option>
            <option value="fan">粉丝</option>
            <option value="creator">创作者</option>
          </select>
        </div>

        <div className="flex items-center">
          <input 
            type="checkbox" 
            id="terms" 
            className="mr-2" 
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            required 
          />
          <label htmlFor="terms" className="text-sm">
            我同意{" "}
            <Link href="/terms" className="text-primary hover:underline">
              服务条款
            </Link>{" "}
            和{" "}
            <Link href="/privacy" className="text-primary hover:underline">
              隐私政策
            </Link>
          </label>
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? '注册中...' : '注册'}
        </Button>
      </form>

      <div className="text-center mt-6">
        <p className="text-sm text-muted-foreground">
          已有账户？{" "}
          <Link href="/login" className="text-primary hover:underline">
            立即登录
          </Link>
        </p>
      </div>

      <div className="mt-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              或使用第三方注册
            </span>
          </div>
        </div>

        <div className="mt-4">
          <Button 
            variant="outline" 
            className="w-full"
            onClick={handleCasdoorRegister}
            disabled={isLoading}
          >
            使用 Casdoor 注册
          </Button>
        </div>
      </div>
    </div>
  );
}
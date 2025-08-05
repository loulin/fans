'use client'

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Label } from "@fan-creator/ui";
import { useAuth } from "@/hooks/useAuth";

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithCasdoor, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const result = await login(email, password);
    
    if (result.success) {
      const returnTo = searchParams.get('returnTo') || '/';
      router.push(returnTo);
    } else {
      setError(result.error || '登录失败');
    }
  };

  const handleCasdoorLogin = () => {
    loginWithCasdoor();
  };

  // Show error messages from URL params
  const urlError = searchParams.get('error');
  const errorMessages = {
    oauth_error: 'OAuth 认证失败',
    invalid_callback: '无效的回调参数',
    auth_failed: '认证失败，请重试',
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">登录</h1>
        <p className="text-muted-foreground">
          登录您的账户以访问平台功能
        </p>
      </div>

      {(error || urlError) && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded mb-4">
          {error || (urlError && errorMessages[urlError as keyof typeof errorMessages]) || '发生未知错误'}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">邮箱</Label>
          <Input
            id="email"
            type="email"
            placeholder="请输入您的邮箱"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="password">密码</Label>
          <Input
            id="password"
            type="password"
            placeholder="请输入您的密码"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input type="checkbox" className="mr-2" />
            <span className="text-sm">记住我</span>
          </label>
          <Link href="/forgot-password" className="text-sm text-primary hover:underline">
            忘记密码？
          </Link>
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? '登录中...' : '登录'}
        </Button>
      </form>

      <div className="text-center mt-6">
        <p className="text-sm text-muted-foreground">
          还没有账户？{" "}
          <Link href="/register" className="text-primary hover:underline">
            立即注册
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
              或使用第三方登录
            </span>
          </div>
        </div>

        <div className="mt-4">
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={handleCasdoorLogin}
            disabled={isLoading}
          >
            使用 Casdoor 登录
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8 max-w-md">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';

import ErrorMessage from '@/components/ErrorMessage';
import Input from '@/components/Input';
import LoadingButton from '@/components/LoadingButton';
import PasswordInput from '@/components/PasswordInput';
import { registerSchema, type RegisterFormData } from '@/lib/validation';

interface RoleOption {
  value: 'fan' | 'creator';
  title: string;
  description: string;
  icon: string;
  highlight: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'fan',
    title: '我是粉丝',
    description: '发现并支持你喜欢的创作者，享受专属福利',
    icon: '💖',
    highlight: '适合热爱内容、愿意付费支持的你',
  },
  {
    value: 'creator',
    title: '我是创作者',
    description: '发布项目、经营粉丝，为创意找到付费支持者',
    icon: '🎨',
    highlight: '适合准备开启创作变现之路的你',
  },
];

function RoleCard({
  option,
  selected,
  onSelect,
}: {
  option: RoleOption;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type='button'
      onClick={onSelect}
      className={`w-full text-left rounded-xl border p-4 transition-all ${
        selected
          ? 'border-primary-500 bg-primary-50 shadow-soft'
          : 'border-gray-200 hover:border-primary-200 hover:bg-gray-50'
      }`}
      aria-pressed={selected}
    >
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <span className='text-2xl'>{option.icon}</span>
          <div>
            <p className='text-lg font-semibold text-gray-900'>{option.title}</p>
            <p className='mt-1 text-sm text-gray-600'>{option.description}</p>
          </div>
        </div>
        {selected && (
          <span className='rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700'>
            已选择
          </span>
        )}
      </div>
      <div className='mt-3 rounded-lg bg-white/60 p-3 text-xs text-gray-500'>
        {option.highlight}
      </div>
    </button>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    role: 'fan' | 'creator';
    userId?: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      displayName: '',
      role: 'fan',
      agreeToTerms: false,
    },
  });

  const selectedRole = watch('role');

  useEffect(() => {
    if (successData) {
      const timer = setTimeout(() => {
        router.push('/login');
      }, 3000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [successData, router]);

  const { title: successTitle, message: successMessage } = useMemo(() => {
    if (!successData) {
      return { title: '', message: '' };
    }

    if (successData.role === 'creator') {
      return {
        title: '🎉 注册成功，创作者身份待审核',
        message: '我们已为你创建创作者资料，稍后可在仪表板完善信息并等待平台确认。',
      };
    }

    return {
      title: '🎉 注册成功，欢迎加入粉丝社区',
      message: '你可以立即登录并开始发现喜欢的创作者，支持他们的下一步创作。',
    };
  }, [successData]);

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    setLoading(true);
    setApiError(null);

    try {
      const { confirmPassword: _confirmPassword, agreeToTerms: _agreeToTerms, ...payload } = data;
      const response = await fetch('/api/session/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
          displayName: payload.displayName,
          role: payload.role,
        }),
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
        setApiError(errorBody?.message ?? '注册失败，请稍后再试');
        return;
      }

      const result = (await response.json()) as { userId?: number };
      setSuccessData({ role: payload.role, userId: result?.userId });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : '注册过程中发生未知错误');
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (successData) {
      return (
        <div className='rounded-2xl bg-white p-8 text-center shadow-soft'>
          <h2 className='text-2xl font-semibold text-gray-900'>{successTitle}</h2>
          <p className='mt-3 text-sm text-gray-600'>{successMessage}</p>
          <p className='mt-6 text-sm text-gray-500'>
            系统将在 3 秒后跳转至登录页，如未跳转请点击下方按钮。
          </p>
          <LoadingButton className='mt-6' variant='primary' onClick={() => router.push('/login')}>
            立即前往登录
          </LoadingButton>
        </div>
      );
    }

    return (
      <div className='space-y-8 rounded-2xl bg-white p-8 shadow-soft'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>创建账号</h1>
          <p className='mt-2 text-sm text-gray-600'>加入粉丝创作者平台，开启你的专属体验。</p>
        </div>

        <form className='space-y-6' onSubmit={handleSubmit(onSubmit)}>
          <input type='hidden' {...register('role')} />
          <div className='space-y-4'>
            <Input
              label='邮箱'
              placeholder='name@example.com'
              {...register('email')}
              error={errors.email?.message}
              type='email'
              autoComplete='email'
            />

            <PasswordInput
              label='设置密码'
              placeholder='请输入安全密码'
              {...register('password')}
              error={errors.password?.message}
            />

            <PasswordInput
              label='确认密码'
              placeholder='请再次输入密码'
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />

            <Input
              label='显示名称'
              placeholder='请输入昵称'
              {...register('displayName')}
              error={errors.displayName?.message}
            />
          </div>

          <div className='space-y-3'>
            <p className='text-sm font-medium text-gray-900'>选择身份</p>
            <div className='grid gap-3 md:grid-cols-2'>
              {ROLE_OPTIONS.map((option) => (
                <RoleCard
                  key={option.value}
                  option={option}
                  selected={selectedRole === option.value}
                  onSelect={() =>
                    setValue('role', option.value, { shouldDirty: true, shouldValidate: true })
                  }
                />
              ))}
            </div>
            {errors.role && <ErrorMessage error={errors.role.message} />}
          </div>

          <label className='flex items-start gap-2 text-sm text-gray-600' htmlFor='agree-to-terms'>
            <input
              type='checkbox'
              className='mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500'
              id='agree-to-terms'
              {...register('agreeToTerms')}
            />
            <span>
              我已阅读并同意
              <Link href='/terms' className='text-primary-600 hover:underline'>
                《用户协议》
              </Link>
              和
              <Link href='/privacy' className='text-primary-600 hover:underline'>
                《隐私政策》
              </Link>
            </span>
          </label>
          {errors.agreeToTerms && <ErrorMessage error={errors.agreeToTerms.message} />}

          {apiError && <ErrorMessage error={apiError} />}

          <LoadingButton
            type='submit'
            loading={loading}
            fullWidth
            disabled={!isValid}
            loadingText='正在创建账号...'
          >
            立即注册
          </LoadingButton>
        </form>

        <p className='text-center text-sm text-gray-500'>
          已有账号？
          <Link href='/login' className='font-medium text-primary-600 hover:underline'>
            立即登录
          </Link>
        </p>
      </div>
    );
  };

  return (
    <main className='min-h-screen bg-gradient-to-b from-gray-50 to-white py-16'>
      <div className='container mx-auto max-w-4xl px-4'>
        <div className='mb-8 text-center'>
          <h1 className='text-3xl font-bold text-gray-900'>粉丝创作者平台</h1>
          <p className='mt-2 text-gray-600'>连接粉丝与创作者，让创意与热爱找到彼此。</p>
        </div>
        {renderContent()}
      </div>
    </main>
  );
}

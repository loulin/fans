import Image from 'next/image';

import type { UserInfoDto } from '@fans/api-client';

interface UserProfileProps {
  user: UserInfoDto;
  onRefresh?: () => void;
  roles?: string[];
}

const roleLabels: Record<string, string> = {
  creator: '创作者',
  fan: '粉丝',
  admin: '管理员',
  ops: '运营',
};

export function UserProfile({ user, onRefresh, roles = [] }: UserProfileProps) {
  const displayName = user.profile?.displayName || `用户 ${user.id}`;
  const avatarUrl = user.profile?.avatarUrl;
  const bio = user.profile?.bio;
  const categories = user.profile?.categories || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'suspended':
        return 'bg-yellow-100 text-yellow-800';
      case 'deleted':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '正常';
      case 'suspended':
        return '暂停';
      case 'deleted':
        return '已删除';
      default:
        return '未知';
    }
  };

  return (
    <div className='bg-white rounded-lg shadow-sm border border-gray-200 p-6'>
      <div className='flex items-start justify-between mb-6'>
        <h2 className='text-xl font-semibold text-gray-900'>用户信息</h2>
        {onRefresh && (
          <button
            type='button'
            onClick={onRefresh}
            className='text-gray-500 hover:text-gray-700 transition-colors'
            title='刷新用户信息'
            aria-label='刷新用户信息'
          >
            <svg
              className='w-5 h-5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
              />
            </svg>
          </button>
        )}
      </div>

      <div className='flex items-start space-x-4'>
        {/* 头像 */}
        <div className='flex-shrink-0'>
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={displayName}
              width={64}
              height={64}
              className='w-16 h-16 rounded-full object-cover'
            />
          ) : (
            <div className='w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center'>
              <svg
                className='w-8 h-8 text-gray-600'
                fill='currentColor'
                viewBox='0 0 20 20'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  fillRule='evenodd'
                  d='M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z'
                  clipRule='evenodd'
                />
              </svg>
            </div>
          )}
        </div>

        {/* 用户信息 */}
        <div className='flex-1 min-w-0'>
          <div className='flex items-center space-x-2 mb-2'>
            <h3 className='text-lg font-medium text-gray-900 truncate'>{displayName}</h3>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}
            >
              {getStatusText(user.status)}
            </span>
            {roles.length > 0 && (
              <div className='flex flex-wrap items-center gap-1'>
                {roles.map((role) => (
                  <span
                    key={role}
                    className='inline-flex items-center rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700'
                  >
                    {roleLabels[role] ?? role}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className='space-y-2 text-sm text-gray-600'>
            <div className='flex items-center'>
              <span className='font-medium w-16'>用户ID:</span>
              <span>{user.id}</span>
            </div>

            {bio && (
              <div className='flex items-start'>
                <span className='font-medium w-16 flex-shrink-0'>简介:</span>
                <span className='break-words'>{bio}</span>
              </div>
            )}

            {categories.length > 0 && (
              <div className='flex items-start'>
                <span className='font-medium w-16 flex-shrink-0'>兴趣:</span>
                <div className='flex flex-wrap gap-1'>
                  {categories.map((category) => (
                    <span
                      key={category}
                      className='inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800'
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className='flex items-center'>
              <span className='font-medium w-16'>注册时间:</span>
              <span>{new Date(user.createdAt).toLocaleString('zh-CN')}</span>
            </div>

            <div className='flex items-center'>
              <span className='font-medium w-16'>更新时间:</span>
              <span>{new Date(user.updatedAt).toLocaleString('zh-CN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

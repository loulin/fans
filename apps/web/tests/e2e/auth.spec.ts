import { test, expect, Page } from '@playwright/test';

const SUCCESS_USER = {
  id: 101,
  displayName: '用户 101',
  roles: ['fan'] as const,
};

async function mockSessionSuccess(page: Page) {
  await page.route('**/api/session/refresh', (route) => {
    route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.route('**/api/session/user', (route) => {
    route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        id: SUCCESS_USER.id,
        status: 'active',
        profile: { displayName: SUCCESS_USER.displayName },
        roles: SUCCESS_USER.roles,
      }),
    });
  });
}

test.describe('Web 登录体验', () => {
  test('用户可以成功登录并访问仪表板', async ({ page }) => {
    await mockSessionSuccess(page);

    await page.route('**/api/session/login', (route) => {
      route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/login');

    await Promise.all([
      page.waitForURL(/\/dashboard$/),
      page.getByRole('button', { name: '登录' }).click(),
    ]);

    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: '个人控制中心' })).toBeVisible();
    await expect(page.getByText(new RegExp(`欢迎，\\s*${SUCCESS_USER.displayName}`))).toBeVisible();
  });

  test('邮箱或密码错误时展示提示', async ({ page }) => {
    await mockSessionSuccess(page);

    await page.route('**/api/session/login', (route) => {
      route.fulfill({
        status: 401,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          code: 'INVALID_CREDENTIALS',
          message: '邮箱或密码错误',
        }),
      });
    });

    await page.goto('/login');
    await page.getByRole('button', { name: '登录' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page
        .getByRole('main', { name: '登录页面' })
        .getByRole('alert')
        .filter({ hasText: '邮箱或密码错误' })
        .first(),
    ).toBeVisible();
  });

  test('频率限制会展示倒计时提示', async ({ page }) => {
    await mockSessionSuccess(page);

    await page.route('**/api/session/login', (route) => {
      route.fulfill({
        status: 429,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          code: 'RATE_LIMITED',
          message: '操作过于频繁，请稍后再试',
          details: { retryAfter: 3 },
        }),
      });
    });

    await page.goto('/login');
    await page.getByRole('button', { name: '登录' }).click();

    await expect(
      page
        .getByRole('main', { name: '登录页面' })
        .getByRole('alert')
        .filter({ hasText: '操作过于频繁' })
        .first(),
    ).toBeVisible();

    await expect(page.getByText(/请等待 \d+ 秒后重试/)).toBeVisible();
    await expect(
      page
        .getByRole('main', { name: '登录页面' })
        .getByRole('alert')
        .filter({ hasText: '操作过于频繁' }),
    ).not.toBeVisible({ timeout: 6_000 });
  });

  test('未登录访问仪表板会被重定向', async ({ page }) => {
    await page.route('**/api/session/refresh', (route) => {
      route.fulfill({
        status: 401,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: 'INVALID_REFRESH_TOKEN' }),
      });
    });

    await page.goto('/dashboard');

    const errorCard = page.getByRole('heading', { name: '认证失败' });
    await expect(errorCard).toBeVisible();
    await expect(page.getByRole('link', { name: '重新登录' })).toBeVisible();
  });
});

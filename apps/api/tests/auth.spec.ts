import { test, expect, APIRequestContext } from '@playwright/test';

const creatorEmail = 'creator@example.com';
const creatorPass = 'Creator123!';

test.describe('Auth API', () => {
  test('password login, refresh rotation, link identity conflict', async ({ request }) => {
    const base = process.env.API_BASE_URL || 'http://localhost:3001/api/v1';

    // Login
    const loginRes = await request.post(`${base}/auth/login`, {
      data: {
        provider: 'password',
        identifier: creatorEmail,
        credential: creatorPass,
      },
    });
    expect(loginRes.ok()).toBeTruthy();
    const loginJson = await loginRes.json();
    expect(loginJson).toHaveProperty('accessToken');
    expect(loginJson).toHaveProperty('refreshToken');
    expect(loginJson).toHaveProperty('userId');

    const { userId, refreshToken } = loginJson as {
      userId: number;
      refreshToken: string;
    };

    // Refresh
    const refreshRes = await request.post(`${base}/auth/refresh`, {
      data: { refreshToken },
    });
    expect(refreshRes.ok()).toBeTruthy();
    const refreshJson = await refreshRes.json();
    expect(refreshJson).toHaveProperty('accessToken');
    expect(refreshJson).toHaveProperty('refreshToken');

    // Old refresh should be invalid after rotation
    const oldRefreshRes = await request.post(`${base}/auth/refresh`, {
      data: { refreshToken },
    });
    expect(oldRefreshRes.status()).toBe(401);

    // Link identity conflict (bind same email/password again)
    const linkRes = await request.post(`${base}/auth/link-identity`, {
      headers: { Authorization: `Bearer ${loginJson.accessToken}` },
      data: {
        provider: 'password',
        identifier: creatorEmail,
        credential: creatorPass,
      },
    });
    expect(linkRes.status()).toBe(409);
  });
});

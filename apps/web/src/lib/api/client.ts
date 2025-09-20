import { configureApiClient } from '@fans/api-client';

// Configure the API client for the web app
export function initializeApiClient() {
  configureApiClient({
    baseUrl: '/api/proxy', // Use the proxy endpoint
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// Initialize client on module load
initializeApiClient();

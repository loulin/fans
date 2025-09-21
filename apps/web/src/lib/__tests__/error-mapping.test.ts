// Jest globals are available in test environment
import {
  mapErrorCodeToMessage,
  extractApiError,
  extractValidationErrors,
  shouldRetryOnError,
  getRetryDelay,
  API_ERROR_CODES,
  ERROR_MESSAGES,
  DEFAULT_ERROR_MESSAGE,
} from '../error-mapping';

describe('error mapping utilities', () => {
  describe('mapErrorCodeToMessage', () => {
    it('maps known error codes to user-friendly messages', () => {
      expect(mapErrorCodeToMessage(API_ERROR_CODES.INVALID_CREDENTIALS)).toBe(
        ERROR_MESSAGES[API_ERROR_CODES.INVALID_CREDENTIALS],
      );

      expect(mapErrorCodeToMessage(API_ERROR_CODES.RATE_LIMITED)).toBe(
        ERROR_MESSAGES[API_ERROR_CODES.RATE_LIMITED],
      );

      expect(mapErrorCodeToMessage(API_ERROR_CODES.NETWORK_ERROR)).toBe(
        ERROR_MESSAGES[API_ERROR_CODES.NETWORK_ERROR],
      );
    });

    it('returns default message for unknown error codes', () => {
      expect(mapErrorCodeToMessage('UNKNOWN_CODE')).toBe(DEFAULT_ERROR_MESSAGE);
      expect(mapErrorCodeToMessage('')).toBe(DEFAULT_ERROR_MESSAGE);
    });
  });

  describe('extractApiError', () => {
    it('extracts error from Response object', async () => {
      const mockResponse = new Response(
        JSON.stringify({
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid login credentials',
        }),
        {
          status: 401,
          headers: { 'content-type': 'application/json' },
        },
      );

      const result = await extractApiError(mockResponse);

      expect(result.code).toBe('INVALID_CREDENTIALS');
      expect(result.message).toBe('Invalid login credentials');
      expect(result.userMessage).toBe(ERROR_MESSAGES.INVALID_CREDENTIALS);
    });

    it('extracts error from Error object', async () => {
      const error = new Error('Network timeout');
      error.name = 'TypeError';

      const result = await extractApiError(error);

      expect(result.code).toBe(API_ERROR_CODES.NETWORK_ERROR);
      expect(result.message).toBe('Network timeout');
      expect(result.userMessage).toBe(ERROR_MESSAGES[API_ERROR_CODES.NETWORK_ERROR]);
    });

    it('handles network retry exhausted error', async () => {
      const error = new Error('NETWORK_RETRY_EXHAUSTED');

      const result = await extractApiError(error);

      expect(result.code).toBe(API_ERROR_CODES.NETWORK_ERROR);
      expect(result.message).toBe('NETWORK_RETRY_EXHAUSTED');
      expect(result.userMessage).toBe(ERROR_MESSAGES[API_ERROR_CODES.NETWORK_ERROR]);
    });

    it('handles unknown error types', async () => {
      const result = await extractApiError('some string error');

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.userMessage).toBe(DEFAULT_ERROR_MESSAGE);
    });

    it('handles Response without JSON content', async () => {
      const mockResponse = new Response('Not Found', {
        status: 404,
        statusText: 'Not Found',
      });

      const result = await extractApiError(mockResponse);

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.message).toBe('HTTP 404: Not Found');
      expect(result.userMessage).toBe(DEFAULT_ERROR_MESSAGE);
    });

    it('handles object with code property', async () => {
      const errorObject = {
        code: 'VALIDATION_FAILED',
        message: 'Validation error',
        details: { field: 'email', message: 'Invalid email' },
      };

      const result = await extractApiError(errorObject);

      expect(result.code).toBe('VALIDATION_FAILED');
      expect(result.message).toBe('Validation error');
      expect(result.userMessage).toBe(ERROR_MESSAGES.VALIDATION_FAILED);
      expect(result.details).toEqual(errorObject.details);
    });
  });

  describe('extractValidationErrors', () => {
    it('extracts field-specific validation errors', () => {
      const details = {
        errors: [
          { field: 'email', message: 'Invalid email format' },
          { field: 'password', message: 'Password too short' },
        ],
      };

      const result = extractValidationErrors(details);

      expect(result).toEqual({
        email: 'Invalid email format',
        password: 'Password too short',
      });
    });

    it('filters out invalid error entries', () => {
      const details = {
        errors: [
          { field: 'email', message: 'Invalid email format' },
          { field: null as any, message: 'Invalid entry' }, // Invalid
          { field: 'password' } as any, // Missing message
          null as any, // Invalid entry
          { message: 'No field' } as any, // Missing field
        ],
      };

      const result = extractValidationErrors(details);

      expect(result).toEqual({
        email: 'Invalid email format',
      });
    });

    it('returns empty object for null/undefined details', () => {
      expect(extractValidationErrors(null)).toEqual({});
      expect(extractValidationErrors(undefined)).toEqual({});
      expect(extractValidationErrors({})).toEqual({});
    });

    it('returns empty object for non-array errors', () => {
      const details = {
        errors: 'not an array' as any,
      };

      const result = extractValidationErrors(details);
      expect(result).toEqual({});
    });
  });

  describe('shouldRetryOnError', () => {
    it('returns true for retryable error codes', () => {
      expect(shouldRetryOnError(API_ERROR_CODES.RATE_LIMITED)).toBe(true);
      expect(shouldRetryOnError(API_ERROR_CODES.INTERNAL_SERVER_ERROR)).toBe(true);
      expect(shouldRetryOnError(API_ERROR_CODES.NETWORK_ERROR)).toBe(true);
    });

    it('returns false for non-retryable error codes', () => {
      expect(shouldRetryOnError(API_ERROR_CODES.INVALID_CREDENTIALS)).toBe(false);
      expect(shouldRetryOnError(API_ERROR_CODES.VALIDATION_FAILED)).toBe(false);
      expect(shouldRetryOnError('UNKNOWN_ERROR')).toBe(false);
    });
  });

  describe('getRetryDelay', () => {
    it('returns specific delays for different error codes', () => {
      expect(getRetryDelay(API_ERROR_CODES.RATE_LIMITED)).toBe(5000);
      expect(getRetryDelay(API_ERROR_CODES.LOCKED)).toBe(30000);
    });

    it('returns default delay for unknown error codes', () => {
      expect(getRetryDelay('UNKNOWN_ERROR')).toBe(2000);
      expect(getRetryDelay(API_ERROR_CODES.NETWORK_ERROR)).toBe(2000);
    });
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { useAdminStore } from '@/stores/adminStore';

vi.mock('axios');
vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));

describe('AppsPort', () => {
  let AppsPort;

  beforeEach(async () => {
    vi.stubEnv('VITE_APP_API_URL', 'https://api.example.test/');
    vi.stubEnv('VITE_APP_LICENSE', 'request-license');
    vi.stubEnv('VITE_APP_ID', '42');
    vi.stubEnv('NODE_ENV', 'production');
    vi.mocked(useAdminStore).mockReturnValue({
      getToken: vi.fn(() => 'token'),
      getUser: vi.fn(() => ({ id: 7 })),
    });
    vi.resetModules();
    const portModule = await import('@/ports/appsPort');
    AppsPort = portModule.AppsPort;
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  const headers = {
    accept: 'application/json',
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    Authorization: 'Bearer token',
  };

  it('posts the authenticated request for the requested app', async () => {
    const response = { data: { id: 23 } };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(AppsPort.getAppByIdAsync(23)).resolves.toBe(response);
    expect(axios).toHaveBeenCalledOnce();
    expect(axios).toHaveBeenCalledWith({
      method: 'post',
      url: 'https://api.example.test/api/v1/apps/23',
      headers,
      data: {
        license: 'request-license',
        requestorId: 7,
        appId: '42',
        paginator: {},
        payload: {},
      },
    });
  });

  it('puts all update fields in the authenticated request payload', async () => {
    const payload = {
      name: 'Sudoku',
      license: 'app-license',
      ownerId: 9,
      localUrl: 'https://local.example.test',
      testUrl: 'https://test.example.test',
      stagingUrl: 'https://staging.example.test',
      prodUrl: 'https://prod.example.test',
      sourceCodeUrl: 'https://source.example.test',
      isActive: true,
      environment: 'test',
      permitSuperUserAccess: true,
      permitCollectiveLogins: false,
      disableCustomUrls: true,
      customEmailConfirmationAction: 'confirm',
      customPasswordResetAction: 'reset',
      useCustomSMTPServer: true,
      smtpServerSettings: { host: 'smtp.example.test' },
      timeFrame: 3,
      accessDuration: 14,
    };
    const response = { data: { id: 23 } };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(AppsPort.putUpdateAppAsync({ id: 23, ...payload })).resolves.toBe(response);
    expect(axios).toHaveBeenCalledOnce();
    expect(axios).toHaveBeenCalledWith({
      method: 'put',
      url: 'https://api.example.test/api/v1/apps/23',
      headers,
      data: {
        license: 'request-license',
        requestorId: 7,
        appId: '42',
        paginator: {},
        payload,
      },
    });
  });

  describe.each([
    {
      method: 'getAppByIdAsync',
      invoke: (port, id, forced) => port.getAppByIdAsync(id, forced),
      invalidIdMessage: 'appId must be a number',
    },
    {
      method: 'putUpdateAppAsync',
      invoke: (port, id, forced) => port.putUpdateAppAsync({ id }, forced),
      invalidIdMessage: 'data.id must be a number',
    },
  ])('$method', ({ invoke, invalidIdMessage }) => {
    it('returns the requested test error without making a request', async () => {
      await expect(invoke(AppsPort, 23, true)).resolves.toEqual(
        new Error('testErrorHandling is true, testing error handling...'),
      );
      expect(axios).not.toHaveBeenCalled();
      expect(useAdminStore).not.toHaveBeenCalled();
    });

    it('returns a validation error for a nonnumeric id', async () => {
      await expect(invoke(AppsPort, 'invalid')).resolves.toEqual(new Error(invalidIdMessage));
      expect(axios).not.toHaveBeenCalled();
      expect(useAdminStore).not.toHaveBeenCalled();
    });

    it.each([
      ['development', true],
      ['production', false],
    ])('returns request errors in %s mode', async (environment, shouldLog) => {
      vi.stubEnv('NODE_ENV', environment);
      const error = new Error('Request failed');
      vi.mocked(axios).mockRejectedValue(error);
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      await expect(invoke(AppsPort, 23)).resolves.toBe(error);
      expect(axios).toHaveBeenCalledOnce();
      expect(consoleError.mock.calls).toEqual(shouldLog ? [['error: ', error]] : []);
    });
  });
});

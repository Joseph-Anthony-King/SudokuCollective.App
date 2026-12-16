import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminPort } from '@/ports/adminPort';
import { AdminService } from '@/services/adminService';

vi.mock('@/ports/adminPort', () => ({
  AdminPort: { getHelloWorldAsync: vi.fn() },
}));

describe('AdminService', () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it('returns the response from the admin port', async () => {
    const response = { message: 'Hello, world!' };
    vi.mocked(AdminPort.getHelloWorldAsync).mockResolvedValue(response);

    await expect(AdminService.getHelloWorldAsync()).resolves.toBe(response);
    expect(AdminPort.getHelloWorldAsync).toHaveBeenCalledOnce();
    expect(AdminPort.getHelloWorldAsync).toHaveBeenCalledWith();
  });

  it('passes through an error returned by the admin port', async () => {
    const error = new Error('Request failed');
    vi.mocked(AdminPort.getHelloWorldAsync).mockResolvedValue(error);

    await expect(AdminService.getHelloWorldAsync()).resolves.toBe(error);
  });

  it('propagates a rejection from the admin port', async () => {
    const error = new Error('Request rejected');
    vi.mocked(AdminPort.getHelloWorldAsync).mockRejectedValue(error);

    await expect(AdminService.getHelloWorldAsync()).rejects.toBe(error);
  });
});

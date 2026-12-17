import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { useAdminStore } from '@/stores/adminStore';

vi.mock('axios');
vi.mock('@/stores/adminStore', () => ({ useAdminStore: vi.fn() }));

const anonymousHeaders = {
  accept: 'application/json',
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};
const authenticatedHeaders = { ...anonymousHeaders, Authorization: 'Bearer token' };

const rows = Array.from({ length: 9 }, () => [1, 2, 3, 4, 5, 6, 7, 8, 9]);
const matrix = {
  firstRow: rows[0],
  secondRow: rows[1],
  thirdRow: rows[2],
  fourthRow: rows[3],
  fifthRow: rows[4],
  sixthRow: rows[5],
  seventhRow: rows[6],
  eighthRow: rows[7],
  ninthRow: rows[8],
};

describe('SolutionsPort', () => {
  let SolutionsPort;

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
    ({ SolutionsPort } = await import('@/ports/solutionsPort'));
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('solves a matrix by posting its nine rows', async () => {
    const response = { data: {} };
    vi.mocked(axios).mockResolvedValue(response);

    await expect(SolutionsPort.postSolveAsync(matrix)).resolves.toBe(response);
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/solutions/solve',
      headers: anonymousHeaders,
      data: matrix,
    });
  });

  it('gets a generated solution anonymously', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await SolutionsPort.getGenerateAsync();
    expect(axios).toHaveBeenCalledWith({
      method: 'GET',
      url: 'https://api.example.test/api/v1/solutions/generate',
      headers: anonymousHeaders,
    });
  });

  it('gets a saved solution with the authenticated envelope', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await SolutionsPort.postSolutionAsync(12);
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/solutions/12',
      headers: authenticatedHeaders,
      data: {
        license: 'request-license',
        requestorId: 7,
        appId: '42',
        paginator: {},
        payload: {},
      },
    });
  });

  it('lists saved solutions with the authenticated envelope', async () => {
    vi.mocked(axios).mockResolvedValue({ data: {} });

    await SolutionsPort.postSolutionsAsync();
    expect(axios).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://api.example.test/api/v1/solutions',
      headers: authenticatedHeaders,
      data: {
        license: 'request-license',
        requestorId: 7,
        appId: '42',
        paginator: {},
        payload: {},
      },
    });
  });

  it('returns the requested test error without making a request', async () => {
    await expect(SolutionsPort.getGenerateAsync(true)).resolves.toEqual(
      new Error('testErrorHandling is true, testing error handling...'),
    );
    expect(axios).not.toHaveBeenCalled();
  });

  it('returns request errors instead of throwing', async () => {
    const error = new Error('Request failed');
    vi.mocked(axios).mockRejectedValue(error);

    await expect(SolutionsPort.postSolveAsync(matrix)).resolves.toBe(error);
  });

  it.each([
    {
      invoke: () => SolutionsPort.postSolveAsync({ ...matrix, ninthRow: [1, 2, 3] }),
      message: 'matrix must contain nine rows of nine values',
    },
    {
      invoke: () => SolutionsPort.postSolveAsync(undefined),
      message: 'matrix must contain nine rows of nine values',
    },
    {
      invoke: () => SolutionsPort.postSolutionAsync('12'),
      message: 'id must be an integer',
    },
  ])('returns a validation error: $message', async ({ invoke, message }) => {
    await expect(invoke()).resolves.toEqual(new Error(message));
    expect(axios).not.toHaveBeenCalled();
  });
});

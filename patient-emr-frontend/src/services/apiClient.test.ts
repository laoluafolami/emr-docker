import { apiClient } from './apiClient';

// Mock fetch
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe('apiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test('makes GET request with correct headers', async () => {
    const mockResponse = { data: 'test' };
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const result = await apiClient.get('/test');

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:5000/api/test', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    expect(result).toEqual(mockResponse);
  });

  test('includes authorization header when token exists', async () => {
    localStorage.setItem('token', 'test-token');
    
    const mockResponse = { data: 'test' };
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    await apiClient.get('/test');

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:5000/api/test', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
    });
  });

  test('makes POST request with body', async () => {
    const mockResponse = { success: true };
    const requestBody = { name: 'test' };
    
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const result = await apiClient.post('/test', requestBody);

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:5000/api/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    expect(result).toEqual(mockResponse);
  });

  test('makes PUT request with body', async () => {
    const mockResponse = { updated: true };
    const requestBody = { name: 'updated' };
    
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const result = await apiClient.put('/test/1', requestBody);

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:5000/api/test/1', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    expect(result).toEqual(mockResponse);
  });

  test('makes DELETE request', async () => {
    const mockResponse = { deleted: true };
    
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const result = await apiClient.delete('/test/1');

    expect(mockFetch).toHaveBeenCalledWith('http://localhost:5000/api/test/1', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    expect(result).toEqual(mockResponse);
  });

  test('throws error for non-ok response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    } as Response);

    await expect(apiClient.get('/test')).rejects.toThrow('HTTP error! status: 404');
  });

  test('throws error for network failure', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));

    await expect(apiClient.get('/test')).rejects.toThrow('Network error');
  });
});
import { APIRequestContext, expect } from '@playwright/test';

const API_BASE = 'http://localhost:8000';

export class QuoteApiClient {
  constructor(private request: APIRequestContext) {}

  async login(email: string, password: string): Promise<string> {
    const res = await this.request.post(`${API_BASE}/api/auth/login`, {
      data: { email, password },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    return body.access_token;
  }

  async getOrder(orderId: string) {
    const res = await this.request.get(`${API_BASE}/api/orders/${orderId}`);
    expect(res.status()).toBe(200);
    return res.json();
  }
}

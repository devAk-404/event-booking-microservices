import CircuitBreaker from 'opossum';

export const authServiceBreaker = new CircuitBreaker<[() => Promise<any>], any>(
  async (operation) => operation(),
  {
    timeout: 10000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000,
  }
);

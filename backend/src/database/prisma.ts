import { PrismaClient } from '@prisma/client';
import { mockStore } from './mockStore';

let realPrismaAvailable = false;
let realPrismaChecked = false;

const rawPrisma = new PrismaClient();

// Quickly test MongoDB connection without hanging the server
(async () => {
  try {
    const connectPromise = rawPrisma.$connect();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('DB Connect Timeout')), 2000)
    );
    await Promise.race([connectPromise, timeoutPromise]);
    realPrismaAvailable = true;
    console.log('[DATABASE] Successfully connected to MongoDB via Prisma.');
  } catch (err: any) {
    realPrismaAvailable = false;
    console.warn('[DATABASE] MongoDB connection unavailable or timed out. Operating in resilient simulated storage mode.');
  } finally {
    realPrismaChecked = true;
  }
})();

const prismaHandler: ProxyHandler<any> = {
  get(target, propKey) {
    if (typeof propKey !== 'string') return (target as any)[propKey];
    if (propKey === '$connect' || propKey === '$disconnect') {
      return async () => {};
    }

    const mockModel = (mockStore.api as any)[propKey];
    const realModel = target[propKey];

    if (!mockModel) {
      return realModel;
    }

    return new Proxy(realModel || {}, {
      get(_mTarget, actionKey) {
        if (typeof actionKey !== 'string') return (_mTarget as any)[actionKey];
        const mockFn = mockModel[actionKey];

        return async (...args: any[]) => {
          if (!realPrismaAvailable) {
            if (mockFn) return mockFn(...args);
          }

          try {
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Prisma Query Timeout')), 1500)
            );
            const queryPromise = realModel[actionKey](...args);
            return await Promise.race([queryPromise, timeoutPromise]);
          } catch (err) {
            if (mockFn) {
              return mockFn(...args);
            }
            throw err;
          }
        };
      },
    });
  },
};

const prisma = new Proxy(rawPrisma, prismaHandler) as unknown as PrismaClient;

export default prisma;

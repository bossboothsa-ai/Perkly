import { z } from 'zod';
import { 
  insertBusinessSchema, 
  businesses, 
  customers
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() })
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: z.object({ email: z.string().email(), password: z.string(), name: z.string() }),
      responses: {
        201: z.custom<Omit<typeof businesses.$inferSelect, "passwordHash">>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ email: z.string(), password: z.string() }),
      responses: {
        200: z.custom<Omit<typeof businesses.$inferSelect, "passwordHash">>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() })
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<Omit<typeof businesses.$inferSelect, "passwordHash">>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  businesses: {
    update: {
      method: 'PUT' as const,
      path: '/api/businesses/:id' as const,
      input: insertBusinessSchema.partial(),
      responses: {
        200: z.custom<Omit<typeof businesses.$inferSelect, "passwordHash">>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  public: {
    getBusiness: {
      method: 'GET' as const,
      path: '/api/public/businesses/:id' as const,
      responses: {
        200: z.object({
          id: z.number(),
          name: z.string(),
          logoUrl: z.string().nullable(),
          visitsRequired: z.number(),
          rewardDescription: z.string(),
        }),
        404: errorSchemas.notFound,
      }
    }
  },
  customers: {
    list: {
      method: 'GET' as const,
      path: '/api/customers' as const,
      input: z.object({ search: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.custom<typeof customers.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/customers/:id' as const,
      responses: {
        200: z.custom<typeof customers.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      // Customer self-signs up via link/QR with business ID
      method: 'POST' as const,
      path: '/api/customers' as const,
      input: z.object({ 
        businessId: z.number(), 
        name: z.string(), 
        phone: z.string(), 
        birthday: z.string().optional() 
      }),
      responses: {
        201: z.custom<typeof customers.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    scan: {
      // Staff scans QR code to record visit
      method: 'POST' as const,
      path: '/api/customers/scan' as const,
      input: z.object({ customerId: z.string() }),
      responses: {
        200: z.object({ 
          success: z.boolean(), 
          customer: z.custom<typeof customers.$inferSelect>(), 
          isRewardAvailable: z.boolean(),
          message: z.string()
        }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    },
    redeem: {
      // Staff redeems reward
      method: 'POST' as const,
      path: '/api/customers/redeem' as const,
      input: z.object({ customerId: z.string() }),
      responses: {
        200: z.object({
          success: z.boolean(),
          customer: z.custom<typeof customers.$inferSelect>(),
          message: z.string()
        }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

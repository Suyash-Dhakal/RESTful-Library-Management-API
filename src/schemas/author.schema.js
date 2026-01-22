import { z } from 'zod';

export const createAuthorSchema = z.object({
    body: z.object({
        name: z.string().min(2).max(100),
        email: z.email()
    })
});

export const getAuthorSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().positive().max(100).default(10),
        name: z.string().optional().default(''),
        order: z.enum(['asc', 'desc']).optional()
    })
})

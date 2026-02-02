import { z } from 'zod'; 

export const createBookSchema = z.object({
    body: z.object({
        title: z.string().min(2).max(100),
        isbn: z.string().regex(/^\d{10}$/, 'ISBN must be exactly 10 digits'),
        published_year: z.string().regex(/^\d{4}$/, 'Published year must be a valid 4-digit year'),
        author_id: z.string().regex(/^\d+$/, "Author ID must contain only digits"),
    })
});

export const getBookSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().positive().default(10),
        title: z.string().optional().default(''),
        author: z.string().optional().default(''),
        year: z.string().regex(/^\d{4}$/, 'year must be a valid 4-digit year').optional(),
        sort: z.enum(["title", "published_year", "created_at"]).optional(),
        order: z.enum(["asc", "desc"]).optional()
    })
})

export const updateBookSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, "Book ID must contain only digits"),
    }),
    body: z.object({
        title: z.string().min(2).max(100),
        isbn: z.string().regex(/^\d{10}$/, 'ISBN must be exactly 10 digits'),
        published_year: z.string().regex(/^\d{4}$/, 'Published year must be a valid 4-digit year'),
        author_id: z.string().regex(/^\d+$/, "Author ID must contain only digits"),
    })
});
import { z } from 'zod';

export const validate = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse({
                body: req.body,
                params: req.params,
                query: req.query
            });
            next();
        } catch (error) {
            if(error instanceof z.ZodError) {
                return res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors: error.issues?.map(e => ({
                        path: e.path.join('.'),
                        message: e.message
                    })) ?? []
                });
            }
            next(error);
        }
    }
}
import express from 'express';
import { createAuthor, getAuthors, getAuthorById } from '../controllers/authors.controller.js';
import { validate } from '../middleware/validate.js'
import { createAuthorSchema, getAuthorSchema } from '../schemas/author.schema.js';

const router=express.Router();

router.get('/', validate(getAuthorSchema), getAuthors);
router.get('/:id', getAuthorById);
router.post('/', validate(createAuthorSchema), createAuthor);

export default router;
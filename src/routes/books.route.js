import express from 'express';
import {getBooks, createBook, updateBook, getBookById} from '../controllers/books.controller.js';
import { createBookSchema, getBookSchema, updateBookSchema } from '../schemas/book.schema.js';
import { validate } from '../middleware/validate.js'

const router=express.Router();

router.get('/', validate(getBookSchema), getBooks);
router.get('/:id', getBookById);
router.post('/',validate(createBookSchema), createBook);
router.put('/:id',validate(updateBookSchema), updateBook);

export default router;
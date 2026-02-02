import express from 'express';
import {getBooks, createBook, updateBook, getBookById} from '../controllers/books.controller.js';
import { createBookSchema, getBookSchema } from '../schemas/book.schema.js';
import { validate } from '../middleware/validate.js'
import {validateBook} from '../validators/books.validator.js'; 

const router=express.Router();

router.get('/', validate(getBookSchema), getBooks);
router.get('/:id', getBookById);
router.post('/',validate(createBookSchema), createBook);
router.put('/:id',validateBook, updateBook);

export default router;
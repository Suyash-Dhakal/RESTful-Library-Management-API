import {db} from '../../db/db.js';
import { findAll, findById, create, update } from '../repositories/BookRepository.js';
import { buildPaginationResponse } from '../utils/pagination.js';

export const getBooks = async (req, res)=>{
    try {
        const { title='', author='', year, sort, order, page = 1, limit = 10 } = req.query;
        const { books, total } = await findAll(req.query);
        const pagination = buildPaginationResponse(req, parseInt(page), parseInt(limit), total, { title, author, year, sort, order });

        res.status(200).json({books, pagination});
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}

export const getBookById = async (req, res)=>{
    try {
        const {id} = req.params;
        const data = await findById(id);
        if(!data) {
            res.status(404).json({error: "Book not found"});
        }
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}

export const createBook = async (req, res)=>{
    try {
        const bookData = {
            title: req.body.title,
            isbn: req.body.isbn,
            published_year: req.body.published_year,
            author_id: req.body.author_id
        }
        const result = await create(bookData);
        
        if(result) {
            return res.status(201).json(result);
        }
    } catch (error) {
        res.status(500).json(
            {error: "Internal Server Error"},
            {message: error.message}
        );
    }
}

export const updateBook = async (req, res)=>{
    try {
        const {id} = req.params;
        const bookData = {
            title: req.body.title,
            isbn: req.body.isbn,
            published_year: req.body.published_year,
            author_id: req.body.author_id
        }
        
        const result = await update(id, bookData); 
        
        if(result && result.changes > 0) {
            return res.status(200).json({message: "Book updated successfully"});
        }
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}

import { findAll, findById, create } from '../repositories/AuthorRepository.js';
import { buildPaginationResponse } from '../utils/pagination.js';

export const getAuthors = async (req, res) => {
    try {
        const { page = 1, limit=10, name='', order } = req.query;
        const { authors, total } = await findAll(req.query);
        const pagination = buildPaginationResponse(req, parseInt(page), parseInt(limit), total, { name, order })

        res.status(200).json({ authors, pagination});

        } catch (error) {
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to fetch authors'
        });
    }
}

export const getAuthorById = async (req, res)=>{
    try {
        const result = await findById(req.params.id);
        
        if(!result) {
            return res.status(404).json({
                error: "Author not found"
            });
        }

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}

export const createAuthor = async (req, res) => {
    try {
        const authorData = {
            name: req.body.name,
            email: req.body.email
        }
        
        const result = await create(authorData);

        if(result) {
            return res.status(201).json(result);
        }
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}
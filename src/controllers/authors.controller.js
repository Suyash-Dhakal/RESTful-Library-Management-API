import { buildPaginationResponse } from '../utils/pagination.js';
import { dbAll, dbRun } from '../utils/dbHelpers.js'

export const getAuthors = async (req, res) => {
    try {
        const { name = '', order, page = 1, limit = 10 } = req.query;

        const currentPage = parseInt(page);
        const perPage = parseInt(limit);
        const offset = (currentPage - 1) * perPage;

        let query = `
            SELECT authors.*, COUNT(books.id) as book_count
            FROM authors
            LEFT JOIN books ON authors.id = books.author_id
        `;
        let countQuery = 'SELECT COUNT(*) as total FROM authors';
        let queryParams = [];

        // Filter by name (partial match)
        if (name) {
            query += ' WHERE authors.name LIKE ? ';
            countQuery += ' WHERE name LIKE ?';
            queryParams.push(`%${name}%`);
        }

        query += ' GROUP BY authors.id ORDER BY book_count ' + (order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC') + ' LIMIT ? OFFSET ?';

        // Get total count first
        const countResult = await dbAll(countQuery, queryParams)
        const total = countResult[0].total;

        const authors = await dbAll(query, [...queryParams, perPage, offset]);
        const pagination = buildPaginationResponse(req, currentPage, perPage, total, {name, order});

        res.status(200).json({ authors, pagination });

        } catch (error) {
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to fetch authors'
        });
    }
}

export const getAuthorById = async (req, res)=>{
    try {
        const {id} = req.params;
        const sql = `
        SELECT authors.*, books.id as book_id, books.title as book_title, 
        books.published_year as book_published_year, books.isbn as book_isbn
        FROM authors LEFT JOIN books ON authors.id = books.author_id
        WHERE authors.id = ?
        `;

        const rows = await dbAll(sql, [id]);

        if (!rows.length) {
            return res.status(404).json({
                error: "Author not found"
            });
        }

        const { id: authorId, name, email, created_at } = rows[0];
        const books = rows.filter(r => r.book_id).map(r => ({
            id: r.book_id,
            title: r.book_title,
            publishedYear: r.book_published_year,
            isbn: r.book_isbn
        }));

        res.status(200).json({
            author: { id: authorId, name, email, createdAt: created_at },
            books
        });
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}

export const createAuthor = async (req, res) => {
    try {
        await dbRun('INSERT INTO authors (name, email) VALUES (?, ?)', [req.body.name, req.body.email]);

        return res.status(201).json({message: "Author created successfully"});
    } catch (error) {
        res.status(500).json({error: "Internal Server Error"});
    }
}
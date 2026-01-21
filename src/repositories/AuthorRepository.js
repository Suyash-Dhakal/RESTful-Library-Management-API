import { buildPaginationResponse } from "../utils/pagination.js";
import { dbAll, dbRun, dbGet } from "../utils/dbHelpers.js";

export const findAll = async (queryParams) => {
  const { name = "", order, page = 1, limit = 10 } = queryParams;
  const currentPage = parseInt(page);
  const perPage = parseInt(limit);
  const offset = (currentPage - 1) * perPage;

  let query = `
                SELECT authors.*, COUNT(books.id) as book_count
                FROM authors
                LEFT JOIN books ON authors.id = books.author_id
            `;
  let countQuery = "SELECT COUNT(*) as total FROM authors";
  let sqlParams = [];

  // Filter by name (partial match)
  if (name) {
    query += " WHERE authors.name LIKE ? ";
    countQuery += " WHERE name LIKE ?";
    sqlParams.push(`%${name}%`);
  }

  query +=
    " GROUP BY authors.id ORDER BY book_count " +
    (order?.toUpperCase() === "ASC" ? "ASC" : "DESC") +
    " LIMIT ? OFFSET ?";

  // Get total count first
  const countResult = await dbAll(countQuery, sqlParams);
  const total = countResult[0].total;

  const authors = await dbAll(query, [...sqlParams, perPage, offset]);

  return {
    authors,
    total,
  };
};

export const findById = async (id) => {
        const sql = `
        SELECT authors.*, books.id as book_id, books.title as book_title, 
        books.published_year as book_published_year, books.isbn as book_isbn
        FROM authors LEFT JOIN books ON authors.id = books.author_id
        WHERE authors.id = ?
        `;

        const rows = await dbAll(sql, [id]);

        const { id: authorId, name, email, created_at } = rows[0];
        const books = rows.filter(r => r.book_id).map(r => ({
            id: r.book_id,
            title: r.book_title,
            publishedYear: r.book_published_year,
            isbn: r.book_isbn
        }));

        return {
            author: { id: authorId, name, email, created_at },
            books
        }
}

export const create = async (authorData) => {
    const { name, email } = authorData;
    const res=await dbGet('INSERT INTO authors (name, email) VALUES (?, ?) RETURNING *', [name, email]);
    
    return res;
}
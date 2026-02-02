import { response } from "express";
import { db } from '../../db/db.js'
import { dbAll, dbGet, dbRun } from "../utils/dbHelpers.js";

export const findAll = async (queryParams) => {
  const {
    title = "",
    author = "",
    year,
    sort,
    order,
    page = 1,
    limit = 10,
  } = queryParams;
  const currentPage = parseInt(page);
  const perPage = parseInt(limit);
  const offset = (currentPage - 1) * perPage;

  let query = `
    SELECT books.*, authors.name as author_name 
    FROM books
    LEFT JOIN authors ON books.author_id = authors.id
  `;
  let countQuery = `
    SELECT COUNT(*) as total 
    FROM books 
    LEFT JOIN authors ON books.author_id = authors.id
  `;

  const conditions = [];
  const sqlParams = [];

  if (title) {
    conditions.push("books.title LIKE ?");
    sqlParams.push(`%${title}%`);
  }
  if (author) {
    conditions.push("authors.name LIKE ?");
    sqlParams.push(`%${author}%`);
  }
  if (year) {
    conditions.push("books.published_year = ?");
    sqlParams.push(year);
  }

  if (conditions.length > 0) {
    const whereClause = " WHERE " + conditions.join(" AND ");
    query += whereClause;
    countQuery += whereClause;
  }

  const validSort = ["title", "published_year", "created_at"];
  const sortField = validSort.includes(sort) ? sort : "created_at";
  query += ` ORDER BY ${sortField} ${order?.toUpperCase() === "ASC" ? "ASC" : "DESC"} LIMIT ? OFFSET ?`;

  // Get total count
  const countResult = await dbAll(countQuery, sqlParams);
  const total = countResult[0].total;

  // Get books
  const books = await dbAll(query, [...sqlParams, perPage, offset]);

  return { books, total };
};

export const findById = async (id) => {
  const sql = `
            SELECT books.*, authors.name as author_name, authors.email as author_email FROM books
            LEFT JOIN authors ON books.author_id = authors.id
            WHERE books.id = ?
        `;
  const rows = await dbAll(sql, [id]);
  if (!rows.length) return null;
  return rows[0];
};

export const create = async (bookData) => {
  const { title, isbn, published_year, author_id } = bookData;
  const res = await dbGet(
    `INSERT INTO books (title, isbn, published_year, author_id) VALUES
        (?, ?, ?, ?) RETURNING *`,
    [title, isbn, published_year, author_id],
  );
  return res;
};

export const update = async (id, bookData) => {
  const { title, isbn, published_year, author_id } = bookData; 
  
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE books SET title = ?, isbn = ?, published_year = ?, author_id = ? WHERE id = ?',
      [title, isbn, published_year, author_id, id],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      }
    );
  });
}
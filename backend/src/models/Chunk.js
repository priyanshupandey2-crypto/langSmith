const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Chunk {
  static async create(data) {
    const { documentId, position, content, embedding, tokens, metadata } = data;
    const id = uuidv4();

    const query = `
      INSERT INTO chunks (id, document_id, position, content, embedding, tokens, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const result = await pool.query(query, [
      id,
      documentId,
      position,
      content,
      embedding ? JSON.stringify(embedding) : null,
      tokens,
      JSON.stringify(metadata || {}),
    ]);

    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM chunks WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByDocumentId(documentId) {
    const query = 'SELECT * FROM chunks WHERE document_id = $1 ORDER BY position ASC';
    const result = await pool.query(query, [documentId]);
    return result.rows;
  }

  static async findByDocumentIdPaginated(documentId, skip = 0, limit = 10) {
    const query = `
      SELECT * FROM chunks
      WHERE document_id = $1
      ORDER BY position ASC
      LIMIT $2 OFFSET $3
    `;
    const result = await pool.query(query, [documentId, limit, skip]);
    return result.rows;
  }

  static async countByDocumentId(documentId) {
    const query = 'SELECT COUNT(*) FROM chunks WHERE document_id = $1';
    const result = await pool.query(query, [documentId]);
    return parseInt(result.rows[0].count);
  }

  static async deleteByDocumentId(documentId) {
    const query = 'DELETE FROM chunks WHERE document_id = $1';
    await pool.query(query, [documentId]);
  }

  static async search(query, limit = 10) {
    // Extract keywords from query (words with 2+ chars, excluding common words)
    const stopwords = new Set(['the', 'and', 'for', 'with', 'how', 'can', 'why', 'what', 'who', 'is', 'am', 'are', 'be', 'do', 'i', 'a', 'an', 'in', 'on', 'to']);
    const keywords = query.toLowerCase().split(/\s+/).filter(w => w.length >= 2 && !stopwords.has(w));

    if (keywords.length === 0) {
      // Fallback to exact search
      const result = await pool.query(
        `SELECT c.*, d.name as document_name, d.metadata as document_metadata
         FROM chunks c
         JOIN documents d ON c.document_id = d.id
         WHERE c.content ILIKE '%' || $1 || '%'
         LIMIT $2`,
        [query, limit]
      );
      return result.rows;
    }

    // Search for chunks containing ANY of the keywords
    let orConditions = keywords.map((_, i) => `c.content ILIKE $${i + 1}`).join(' OR ');
    const params = keywords.map(k => `%${k}%`);
    params.push(limit);

    const sqlQuery = `
      SELECT c.*, d.name as document_name, d.metadata as document_metadata
      FROM chunks c
      JOIN documents d ON c.document_id = d.id
      WHERE ${orConditions}
      ORDER BY LENGTH(c.content) ASC
      LIMIT $${keywords.length + 1}
    `;

    const result = await pool.query(sqlQuery, params);
    return result.rows;
  }
}

module.exports = Chunk;

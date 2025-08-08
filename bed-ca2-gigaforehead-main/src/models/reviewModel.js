const pool = require("../services/db");

// Create review
module.exports.createReview = (data, callback) => {
  const SQL = `
    INSERT INTO Review (user_id, title, content, rating)
    VALUES (?, ?, ?, ?)
  `;
  pool.query(SQL, [data.user_id, data.title, data.content, data.rating], callback);
};

// Get all reviews with user info
module.exports.getAllReviews = (callback) => {
  const SQL = `
    SELECT r.id, r.title, r.content, r.rating, r.created_at, u.username
    FROM Review r
    JOIN User u ON r.user_id = u.id
    ORDER BY r.created_at DESC
  `;
  pool.query(SQL, callback);
};

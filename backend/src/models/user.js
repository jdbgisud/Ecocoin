// backend/src/models/user.js
const db = require("../db");

module.exports = {
  async findById(id) {
    const result = await db.query(
      "SELECT * FROM users WHERE id = $1",
      [id]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await db.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    return result.rows[0];
  },

  async updatePassword(id, newHash) {
    return db.query(
      "UPDATE users SET password_hash = $1 WHERE id = $2",
      [newHash, id]
    );
  }
};

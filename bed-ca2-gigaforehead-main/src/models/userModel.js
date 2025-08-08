const pool = require('../services/db');

// create new user manually (no password)
module.exports.createNewUser = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO User (username, email, reputation) 
        VALUES (?, ?, 0)
    `;
    const VALUES = [data.username, data.email];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// register user (used during /register with bcrypt password)
module.exports.insertUser = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO User (username, email, password) 
        VALUES (?, ?, ?)
    `;
    const VALUES = [data.username, data.email, data.password];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// get all users
module.exports.getAllUsers = (callback) => {
    const SQLSTATEMENT = `
        SELECT id, username, email, reputation 
        FROM User
    `;
    pool.query(SQLSTATEMENT, callback);
};

// get user by id
module.exports.getUserById = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT 
            u.id, 
            u.username, 
            u.email, 
            u.reputation, 
            u.guild_id,
            g.name AS guild_name,
            gr.name AS rank_name
        FROM User u
        LEFT JOIN Guild g ON u.guild_id = g.id
        LEFT JOIN GuildRank gr ON u.guild_rank_id = gr.id
        WHERE u.id = ?
    `;
    const VALUES = [data.id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};


// update user by id
module.exports.updateUserById = (data, callback) => {
    const SQLSTATEMENT = `
        UPDATE User 
        SET username = ?, email = ?, reputation = ? 
        WHERE id = ?
    `;
    const VALUES = [data.username, data.email, data.reputation, data.id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.findUserByUsername = (username, callback) => {
  const SQL = `
    SELECT * FROM User WHERE username = ?
  `;
  pool.query(SQL, [username], (err, results) => {
    if (err) return callback(err);
    callback(null, results[0] || null);
  });
};

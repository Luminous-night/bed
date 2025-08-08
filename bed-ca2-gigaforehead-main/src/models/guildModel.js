const pool = require("../services/db");

// ##############################################################
// GUILD RANKS
// ##############################################################

// Get all guild ranks
module.exports.getAllGuildRanks = (callback) => {
    const SQL = `SELECT id, name, required_reputation FROM GuildRank ORDER BY required_reputation ASC`;
    pool.query(SQL, callback);
};

//create guild ranks
module.exports.createGuildRank = (data, callback) => {
    const SQL = `
        INSERT INTO GuildRank (name, required_reputation)
        VALUES (?, ?)
    `;
    pool.query(SQL, [data.name, data.required_reputation], callback);
};

//update guild rank
module.exports.updateGuildRank = (data, callback) => {
    const SQL = `
        UPDATE GuildRank
        SET name = ?, required_reputation = ?
        WHERE id = ?
    `;
    pool.query(SQL, [data.name, data.required_reputation, data.id], callback);
};

// Simple model for updating user rank
module.exports.updateUserGuildRank = (data, callback) => {
    const SQLSTATEMENT = `
        UPDATE User
        SET guild_rank_id = ?
        WHERE id = ?
    `;
    const VALUES = [data.guild_rank_id, data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// ##############################################################
// MISSIONS
// ##############################################################

// Get all missions
module.exports.getAllMissions = (callback) => {
    const SQL = `SELECT * FROM mission`;
    pool.query(SQL, callback);
};


//create mission
module.exports.createMission = (data, callback) => {
    const SQL = `
        INSERT INTO Mission (name, objective_type, required_count, reward_points)
        VALUES (?, ?, ?, ?)
    `;
    pool.query(SQL, [data.name, data.objective_type, data.required_count, data.reward_points], callback);
};

//update mission
module.exports.updateMission = (data, callback) => {
    const SQL = `
        UPDATE Mission
        SET name = ?, objective_type = ?, required_count = ?, reward_points = ?
        WHERE id = ?
    `;
    pool.query(SQL, [data.name, data.objective_type, data.required_count, data.reward_points, data.id], callback);
};

//check and complete mission
module.exports.checkAndCompleteMissions = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT r.vulnerability_id, COUNT(*) AS count
        FROM Report r
        WHERE r.user_id = ? AND r.status = 1
        GROUP BY r.vulnerability_id
    `;
    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};



// ##############################################################
// GUILD
// ##############################################################

// Get all guilds
module.exports.getAllGuilds = (callback) => {
  const SQL = `
    SELECT g.id, g.name, COALESCE(SUM(u.reputation), 0) AS total_reputation
    FROM Guild g
    LEFT JOIN User u ON u.guild_id = g.id
    GROUP BY g.id
    ORDER BY total_reputation DESC
  `;
  pool.query(SQL, callback);
};


//join guild
module.exports.joinGuild = (data, callback) => {
    const SQL = `
        UPDATE User
        SET guild_id = ?
        WHERE id = ?
    `;
    pool.query(SQL, [data.guild_id, data.user_id], callback);
};

module.exports.getUsersInGuild = (data, callback) => {
  const SQL = `
    SELECT u.username, u.reputation, r.name AS rank_name
    FROM User u
    LEFT JOIN GuildRank r ON u.guild_rank_id = r.id
    WHERE u.guild_id = ?
    ORDER BY u.reputation DESC
  `;
  pool.query(SQL, [data.guild_id], callback);
};

const model = require("../models/guildModel");
const pool = require("../services/db");

// ##############################################################
// GUILD RANKS
// ##############################################################

module.exports.verifyUserAndDeterminePromotion = (req, res, next) => {
    const { user_id } = req.body;

    if (user_id === undefined) {
        return res.status(400).json({ message: "Missing user_id" });
    }

    const SQL_GET_USER = `
        SELECT reputation, guild_rank_id
        FROM User
        WHERE id = ?
    `;
    pool.query(SQL_GET_USER, [user_id], (error, userResults) => {
        if (error) return res.sendStatus(500);
        if (userResults.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const userReputation = userResults[0].reputation;
        const currentRankId = userResults[0].guild_rank_id;

        // Set user object into res.locals
        res.locals.user = {
            id: user_id,
            reputation: userReputation,
            rank_id: currentRankId
        };

        const SQL_GET_RANKS = `
            SELECT *
            FROM GuildRank
            ORDER BY required_reputation DESC
        `;
        pool.query(SQL_GET_RANKS, [], (error2, rankResults) => {
            if (error2) return res.sendStatus(500);

            let newRank = null;
            for (const rank of rankResults) {
                if (userReputation >= rank.required_reputation) {
                    newRank = rank;
                    break;
                }
            }

            req.promotion = newRank && newRank.id !== currentRankId ? newRank : null;
            next();
        });
    });
};



// GET /guild/ranks
module.exports.getAllGuildRanks = (req, res) => {
    const callback = (error, results) => {
        if (error) return res.sendStatus(500);
        res.status(200).json(results);
    };
    model.getAllGuildRanks(callback);
};


// Create guild rank
module.exports.createGuildRank = (req, res) => {
    const data = {
        name: req.body.name,
        required_reputation: req.body.required_reputation
    };

    if (data.name === undefined || data.required_reputation === undefined) {
        return res.status(400).json({ message: "Missing name or required_reputation" });
    }

    const callback = (error, result) => {
        if (error) return res.status(500).json({ message: "Server error" });
        res.status(201).json({ id: result.insertId, ...data });
    };

    model.createGuildRank(data, callback);
};

// Update guild rank
module.exports.updateGuildRank = (req, res) => {
    const data = {
        id: req.params.id,
        name: req.body.name,
        required_reputation: req.body.required_reputation
    };

    if (data.name === undefined || data.required_reputation === undefined) {
        return res.status(400).json({ message: "Missing name or required_reputation" });
    }

    const callback = (error, result) => {
        if (error) return res.status(500).json({ message: "Server error" });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Guild rank not found" });
        }
        res.status(200).json({ message: "Guild rank updated", ...data });
    };

    model.updateGuildRank(data, callback);
};

// Check and promote guild rank
module.exports.checkAndPromoteGuildRank = (req, res) => {
    const user = res.locals.user;
    console.log("[Promote] Current user:", user);

    if (!req.promotion) {
        return res.status(200).json({ message: "No guild rank promotion available." });
    }

    const data = {
        user_id: user.id,
        guild_rank_id: req.promotion.id
    };

    const callback = (error, result) => {
        if (error) return res.sendStatus(500);
        res.status(200).json({
            message: "Guild rank promoted.",
            new_rank_name: req.promotion.name
        });
    };

    console.log("[Promote] Trying to update to rank ID:", req.promotion?.id, "for user_id:", user.id);

    model.updateUserGuildRank(data, callback);
};



// ##############################################################
// MISSIONS
// ##############################################################

// Middleware: Check if mission already completed
module.exports.verifyMissionsRemaining = (req, res, next) => {
    const data = { user_id: req.body.user_id };

    if (data.user_id === undefined) {
        return res.status(400).json({
            message: "missing user_id"
        });
    }

    // Check if user exists
    const SQL_USER = `SELECT COUNT(*) AS count FROM User WHERE id = ?`;
    pool.query(SQL_USER, [data.user_id], (err1, userResults) => {
        if (err1) return res.sendStatus(500);
        if (userResults[0].count === 0) return res.status(404).json({
            message: "user not found"
        });

        // Fetch missions with completed status
        const SQL = `
            SELECT 
                m.*, 
                IF(um.completed = 1, TRUE, FALSE) AS completed
            FROM Mission m
            LEFT JOIN UserMission um ON m.id = um.mission_id AND um.user_id = ?
        `;
        pool.query(SQL, [data.user_id], (err2, missions) => {
            if (err2) return res.sendStatus(500);

            req.missions = missions; // Pass to controller if needed

            const pendingCount = missions.filter(m => !m.completed).length;
            if (pendingCount === 0) {
                return res.status(400).json({ message: "All missions already completed." });
            }

            next(); // Continue
        });
    });
};



// GET /guild/missions
module.exports.getAllMissions = (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    let userId;
    try {
        const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
        userId = payload.userId;
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }

    const callback = (error, missions) => {
        if (error) return res.sendStatus(500);

        const SQL = `
            SELECT mission_id, completed
            FROM UserMission
            WHERE user_id = ?
        `;
        pool.query(SQL, [userId], (err2, userMissionRows) => {
            if (err2) return res.sendStatus(500);

            const completedMap = {};
            userMissionRows.forEach(row => {
                completedMap[row.mission_id] = row.completed === 1;
            });

            const enriched = missions.map(mission => ({
                ...mission,
                completed: !!completedMap[mission.id]
            }));

            res.status(200).json(enriched);
        });
    };

    model.getAllMissions(callback);
};




// Create mission
module.exports.createMission = (req, res) => {
    const data = {
        name: req.body.name,
        objective_type: req.body.objective_type,
        required_count: req.body.required_count,
        reward_points: req.body.reward_points
    };

    if (
        data.name === undefined ||
        data.objective_type === undefined ||
        data.required_count === undefined ||
        data.reward_points === undefined
    ) {
        return res.status(400).json({ message: "Missing name, objective_type, required_count, or reward_points" });
    }

    const callback = (error, result) => {
        if (error) return res.status(500).json({ message: "Server error" });
        res.status(201).json({ id: result.insertId, ...data });
    };

    model.createMission(data, callback);
};

// Update mission
module.exports.updateMission = (req, res) => {
    const data = {
        id: req.params.id,
        name: req.body.name,
        objective_type: req.body.objective_type,
        required_count: req.body.required_count,
        reward_points: req.body.reward_points
    };

    if (
        data.name === undefined ||
        data.objective_type === undefined ||
        data.required_count === undefined ||
        data.reward_points === undefined
    ) {
        return res.status(400).json({ message: "Missing name, objective_type, required_count, or reward_points" });
    }

    const callback = (error, result) => {
        if (error) return res.status(500).json({ message: "Server error" });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Mission not found" });
        }
        res.status(200).json(data);
    };

    model.updateMission(data, callback);
};

// Check and complete missions
module.exports.checkAndCompleteMissions = (req, res) => {
    const data = { user_id: req.body.user_id };

    const callback = (error, reportCounts) => {
        if (error) return res.sendStatus(500);

        const SQL_MISSIONS = `SELECT * FROM Mission`;
        pool.query(SQL_MISSIONS, [], (error2, missions) => {
            if (error2) return res.sendStatus(500);

            const SQL_USER_MISSIONS = `
                SELECT mission_id
                FROM UserMission
                WHERE user_id = ? AND completed = TRUE
            `;
            pool.query(SQL_USER_MISSIONS, [data.user_id], (error3, userMissions) => {
                if (error3) return res.sendStatus(500);

                const completedIds = userMissions.map(r => r.mission_id);
                let tasks = 0;
                let completed = [];

                missions.forEach(mission => {
                    const matched = reportCounts.find(r => r.vulnerability_id === mission.vulnerability_id);
                    const alreadyCompleted = completedIds.includes(mission.id);

                    if (matched && matched.count >= mission.required_count && !alreadyCompleted) {
                        tasks++;
                        completed.push(mission.name);

                        const SQL_INSERT = `
                            INSERT INTO UserMission (user_id, mission_id, completed)
                            VALUES (?, ?, TRUE)
                        `;
                        pool.query(SQL_INSERT, [data.user_id, mission.id], (errInsert) => {
                            if (errInsert) {
                                if (--tasks === 0) {
                                    return res.status(500).json({ message: "Server error" });
                                }
                                return;
                            }

                            const SQL_UPDATE_REP = `
                                UPDATE User SET reputation = reputation + ? WHERE id = ?
                            `;
                            pool.query(SQL_UPDATE_REP, [mission.reward_points, data.user_id], (errUpdate) => {
                                if (--tasks === 0) {
                                    if (errUpdate) return res.status(500).json({ message: "Server error" });

                                    res.status(200).json({
                                        message: "Missions completed and rewards granted.",
                                        completed_missions: completed
                                    });
                                }
                            });
                        });
                    }
                });

                if (tasks === 0) {
                    res.status(200).json({ message: "No mission rewards to collect." });
                }
            });
        });
    };

    model.checkAndCompleteMissions(data, callback);
};



// ##############################################################
// GUILD
// ##############################################################

// Middleware: Only validate existence (not undefined)
module.exports.verifyUserAndGuild = (req, res, next) => {
    const data = {
        user_id: req.params.userId,
        guild_id: req.params.guildId
    };

    const SQL = `
        SELECT
            (SELECT COUNT(*) FROM User WHERE id = ?) AS user_exists,
            (SELECT COUNT(*) FROM Guild WHERE id = ?) AS guild_exists
    `;
    pool.query(SQL, [data.user_id, data.guild_id], (error, results) => {
        if (error) return res.status(500).json({ message: "Server error" });
        if (results[0].user_exists === 0 || results[0].guild_exists === 0) {
            return res.status(404).json({ message: "User or Guild not found" });
        }
        next();
    });
};


// GET /guilds
module.exports.getAllGuilds = (req, res) => {
    const callback = (error, results) => {
        if (error) return res.sendStatus(500);
        res.status(200).json(results);
    };
    model.getAllGuilds(callback);
};


// Join guild
module.exports.joinGuild = (req, res) => {
    const data = {
        user_id: req.params.userId,
        guild_id: req.params.guildId    
    };

    const callback = (error, result) => {
        if (error) return res.status(500).json({ message: "Server error" });
        res.status(200).json({ message: "User has joined the guild", guild_id: data.guild_id });
    };

    model.joinGuild(data, callback);
};


module.exports.getUsersInGuild = (req, res) => {
  const data = { guild_id: req.params.guildId };

  const callback = (err, results) => {
    if (err) return res.sendStatus(500);
    res.status(200).json(results);
  };

  model.getUsersInGuild(data, callback);
};

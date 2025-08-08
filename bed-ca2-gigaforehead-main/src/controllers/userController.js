const model = require("../models/userModel.js");
const pool = require('../services/db');

// ##############################################################
// MIDDLEWARE: Check if username or email exists
// ##############################################################
module.exports.checkUsernameOrEmailExist = (req, res, next) => {
    const { username, email } = req.body;

    if (username === undefined || email === undefined) {
        return res.sendStatus(400);
    }

    const SQL = `SELECT id FROM User WHERE username = ? OR email = ?`;
    const VALUES = [username, email];

    pool.query(SQL, VALUES, (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }
        if (results.length > 0) {
            return res.status(409).json({ message: "Username or email already exists" });
        }
        next();
    });
};


// ##############################################################
// POST /users (Create basic user manually without password)
// ##############################################################
module.exports.createNewUser = (req, res) => {
    if (req.body.username === undefined || req.body.email === undefined) {
        return res.sendStatus(400);
    }

    const data = {
        username: req.body.username,
        email: req.body.email
    };

    const callback = (error, insertResults) => {
        if (error) {
            return res.sendStatus(500);
        }
        res.status(201).json({
            id: insertResults.insertId,
            username: data.username,
            email: data.email,
            reputation: 0
        });
    };

    model.createNewUser(data, callback);
};

// ##############################################################
// POST /register (when using bcrypt + JWT)
// ##############################################################
module.exports.register = (req, res, next) => {
    const { username, email } = req.body;
    const password = res.locals.hash; // ✅ use the hashed password

    if (!username || !email || !password) {
        return res.sendStatus(400);
    }

    const data = { username, email, password };

    const callback = (error, insertResults) => {
        if (error) {
            return res.sendStatus(500);
        }

        res.locals.userId = insertResults.insertId; 
        res.locals.message = "Registered successfully";

        next();
    };

    model.insertUser(data, callback);
};

// ##############################################################
// GET /users
// ##############################################################
module.exports.getAllUsers = (req, res) => {
    const callback = (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }
        res.status(200).json(results);
    };
    model.getAllUsers(callback);
};

// ##############################################################
// GET /users/:id
// ##############################################################
module.exports.getUserById = (req, res) => {
    const data = { id: req.params.id };

    const callback = (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }
        if (results.length === 0) {
            return res.sendStatus(404);
        }

        // Return user info including guild_id
        res.status(200).json(results[0]);
    };

    model.getUserById(data, callback);
};


// ##############################################################
// MIDDLEWARE: Check username conflict on update
// ##############################################################
module.exports.checkUsernameConflict = (req, res, next) => {
    const data = {
        id: req.params.id,
        username: req.body.username
    };

    const SQL = `
        SELECT id FROM User WHERE username = ? AND id != ?
    `;
    const VALUES = [data.username, data.id];

    pool.query(SQL, VALUES, (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }
        if (results.length > 0) {
            return res.sendStatus(409);
        }
        next();
    });
};

// ##############################################################
// PUT /users/:id
// ##############################################################
module.exports.updateUserById = (req, res) => {
    if (
        req.body.username === undefined ||
        req.body.email === undefined ||
        req.body.reputation === undefined
    ) {
        return res.sendStatus(400);
    }

    const data = {
        id: req.params.id,
        username: req.body.username,
        email: req.body.email,
        reputation: req.body.reputation
    };

    const callback = (error, result) => {
        if (error) {
            return res.sendStatus(500);
        }
        if (result.affectedRows === 0) {
            return res.sendStatus(404);
        }
        res.status(204).send();
    };

    model.updateUserById(data, callback);
};


module.exports.getMyProfile = (req, res) => {
  const data = { id: res.locals.userId };

  model.getUserById(data, (err, results) => {
    if (err) return res.sendStatus(500);
    if (results.length === 0) return res.sendStatus(404);
    res.status(200).json(results[0]);
  });
};

// ##############################################################
// POST /login (Validate login credentials)
// ##############################################################
module.exports.login = (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  model.findUserByUsername(username, (err, user) => {
    if (err) {
      console.error("DB error finding user:", err);
      return res.status(500).json({ message: "Internal server error" });
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.locals.userId = user.id;
    res.locals.username = user.username;
    res.locals.hash = user.password;
    next();
  });
};

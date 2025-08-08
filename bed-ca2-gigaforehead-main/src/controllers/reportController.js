const model = require("../models/reportModel");
const pool = require("../services/db");

// ##############################################################
// MIDDLEWARE: Verify creation data
// ##############################################################
module.exports.verifyCreateReportData = (req, res, next) => {
  const user_id = res.locals.userId; // from JWT
  const vulnerability_id = req.body.vulnerability_id;

  if (!user_id || !vulnerability_id) {
    return res.sendStatus(400);
  }

  const SQL = `
    SELECT 
      (SELECT COUNT(*) FROM User WHERE id = ?) AS userExists,
      (SELECT COUNT(*) FROM Vulnerability WHERE id = ?) AS vulnExists,
      (SELECT points FROM Vulnerability WHERE id = ?) AS points
  `;
  pool.query(SQL, [user_id, vulnerability_id, vulnerability_id], (error, results) => {
    if (error) return res.sendStatus(500);
    if (results[0].userExists === 0 || results[0].vulnExists === 0) {
      return res.sendStatus(404);
    }
    res.locals.points = results[0].points;
    res.locals.user_id = user_id; // pass it along
    res.locals.vulnerability_id = vulnerability_id;
    next();
  });
};

// ##############################################################
// MIDDLEWARE: Verify update data
// ##############################################################
module.exports.verifyUpdateReportData = (req, res, next) => {
  const report_id = req.params.report_id;
  const user_id = req.body.user_id;

  if (report_id === undefined || user_id === undefined) {
    return res.sendStatus(400);
  }

  const SQL = `
    SELECT 
      (SELECT COUNT(*) FROM Report WHERE id = ?) AS report_count,
      (SELECT COUNT(*) FROM User WHERE id = ?) AS user_count
  `;

  pool.query(SQL, [report_id, user_id], (error, results) => {
    if (error) return res.sendStatus(500);
    if (results[0].report_count === 0 || results[0].user_count === 0) {
      return res.sendStatus(404);
    }
    next();
  });
};



// ##############################################################
// CONTROLLER: Create Report
// ##############################################################
module.exports.createReport = (req, res) => {
    const data = {
        user_id: res.locals.userId,
        vulnerability_id: req.body.vulnerability_id
    };

    const insertCallback = (error, result) => {
        if (error) return res.sendStatus(500);

        const SQL_UPDATE_REP = `
            UPDATE User 
            SET reputation = reputation + ?
            WHERE id = ?
        `;
        pool.query(SQL_UPDATE_REP, [res.locals.points, data.user_id], (error2) => {
            if (error2) return res.sendStatus(500);

            const SQL_GET_REP = `SELECT reputation FROM User WHERE id = ?`;
            pool.query(SQL_GET_REP, [data.user_id], (error3, repResults) => {
                if (error3) return res.sendStatus(500);

                res.status(201).json({
                    id: result.insertId,
                    user_id: data.user_id,
                    vulnerability_id: data.vulnerability_id,
                    status: 0,
                    user_reputation: repResults[0].reputation
                });
            });
        });
    };

    model.createReport(data, insertCallback);
};

// ##############################################################
// CONTROLLER: Update Report
// ##############################################################
module.exports.updateReport = (req, res) => {
    const data = {
        report_id: req.body.report_id,
        status: req.body.status,
        user_id: req.body.user_id,
    };

    model.updateReport(data, (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }

        if (results.affectedRows === 0) {
            return res.status(400).json({ message: "Report is already closed or does not exist." });
        }

        res.status(200).json({ message: "Report closed and reputation awarded successfully." });
    });
};


// ##############################################################
// CONTROLLER: Get All Reports
// ##############################################################
module.exports.getAllReports = (req, res) => {
  const callback = (error, results) => {
    if (error) return res.sendStatus(500);

    const formattedReports = results.map((row) => ({
      id: row.report_id,
      status: row.status,
      username: row.username,
      vulnerability_type: row.vulnerability_type
    }));

    res.status(200).json(formattedReports);
  };

  model.getAllReports(callback);
};

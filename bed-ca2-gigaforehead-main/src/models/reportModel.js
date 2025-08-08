const pool = require("../services/db");

//create report
module.exports.createReport = (data, callback) => {
    const SQL = `
        INSERT INTO Report (user_id, vulnerability_id, status)
        VALUES (?, ?, 0)
    `;
    pool.query(SQL, [data.user_id, data.vulnerability_id], callback);
};

//update report
module.exports.updateReport = (data, callback) => {
    const SQL = `
        UPDATE User u
        JOIN Report r ON r.id = ?
        JOIN Vulnerability v ON r.vulnerability_id = v.id
        SET 
            r.status = ?,
            r.user_id = ?,
            u.reputation = u.reputation + v.points
        WHERE u.id = ? AND r.status = 0
    `;
    pool.query(SQL, [data.report_id, data.status, data.user_id, data.user_id], callback);
};

// reportModel.js
module.exports.getAllReports = (callback) => {
  const SQL = `
    SELECT 
      Report.id AS report_id,
      Report.status,
      Report.vulnerability_id,
      User.username,
      Vulnerability.type AS vulnerability_type
    FROM Report
    JOIN User ON Report.user_id = User.id
    JOIN Vulnerability ON Report.vulnerability_id = Vulnerability.id
  `;
  pool.query(SQL, callback);
};

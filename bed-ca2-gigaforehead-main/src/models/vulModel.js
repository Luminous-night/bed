const pool = require('../services/db');

//create vulnerability 
module.exports.createVulnerability = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO Vulnerability (type, description, points) 
        VALUES (?, ?, ?);
    `;
    const VALUES = [data.type, data.description, data.points];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

//get vulnerability
module.exports.getAllVulnerabilities = (callback) => {
    const SQLSTATEMENT = `SELECT * FROM Vulnerability`;
    pool.query(SQLSTATEMENT, callback);
};
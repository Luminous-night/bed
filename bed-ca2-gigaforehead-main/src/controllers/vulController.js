const model = require("../models/vulModel.js");

//create vulnerability 
module.exports.createVulnerability = (req, res) => {
    const { type, description, points } = req.body;
    if (!type || !description || points === undefined) {
        return res.sendStatus(400);
    }

    const data = { type, description, points };

    const callback = (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }
        res.status(201).json({ id: results.insertId });
    };

    model.createVulnerability(data, callback);
};

//get all vulnerability
module.exports.getAllVulnerabilities = (req, res) => {
    const callback = (error, results) => {
        if (error) {
            return res.sendStatus(500);
        }
        res.status(200).json(results);
    };

    model.getAllVulnerabilities(callback);
};

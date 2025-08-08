// ##############################################################
// REQUIRE MODULES
// ##############################################################
const express = require('express');
const controller = require('../controllers/vulController'); 

// ##############################################################
// CREATE ROUTER
// ##############################################################
const router = express.Router();

// ##############################################################
// DEFINE ROUTES
// ##############################################################
router.post('', controller.createVulnerability);
router.get('', controller.getAllVulnerabilities);

// ##############################################################
// EXPORT ROUTER
// ##############################################################
module.exports = router;

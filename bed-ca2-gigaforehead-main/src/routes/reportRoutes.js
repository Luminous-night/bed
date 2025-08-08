// ##############################################################
// REQUIRE MODULES
// ##############################################################
const express = require('express');
const reportController = require('../controllers/reportController');
const jwtMiddleware = require('../middlewares/jwtMiddleware');

// ##############################################################
// CREATE ROUTER
// ##############################################################
const router = express.Router();

// ##############################################################
// DEFINE ROUTES
// ##############################################################
router.post(
  '/',
  jwtMiddleware.verifyToken,
  reportController.verifyCreateReportData,
  reportController.createReport
);

router.put(
  '/:report_id',
  jwtMiddleware.verifyToken,
  reportController.verifyUpdateReportData,
  reportController.updateReport
);

router.get(
  '/',
  reportController.getAllReports
);

// ##############################################################
// EXPORT ROUTER
// ##############################################################
module.exports = router;

// ##############################################################
// REQUIRE MODULES
// ##############################################################
const express = require("express");
const controller = require("../controllers/reviewController");
const jwtMiddleware = require("../middlewares/jwtMiddleware");

// ##############################################################
// CREATE ROUTER
// ##############################################################
const router = express.Router();

// ##############################################################
// DEFINE ROUTES
// ##############################################################
router.post("/", jwtMiddleware.verifyToken, controller.createReview);
router.get("/", controller.getAllReviews);

// ##############################################################
// EXPORT ROUTER
// ##############################################################
module.exports = router;

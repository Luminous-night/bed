// ##############################################################
// REQUIRE MODULES
// ##############################################################
const express = require('express');

// ##############################################################
// CREATE ROUTER
// ##############################################################
const router = express.Router();

// ##############################################################
// IMPORT SUB-ROUTES
// ##############################################################
const userRoutes = require('./userRoutes');
const vulRoutes = require('./vulRoutes');
const reportRoutes = require('./reportRoutes');
const guildRoutes = require ('./guildRoutes');
const reviewRoutes = require ('./reviewRoutes');

// ##############################################################
// DEFINE ROUTES
// ##############################################################
router.use('/users', userRoutes);
router.use('/vulnerabilities', vulRoutes);
router.use('/reports', reportRoutes);
router.use('/guilds', guildRoutes);
router.use('/reviews', reviewRoutes);

console.log("[ROUTER] mainRoutes loaded");

// ##############################################################
// EXPORT ROUTER
// ##############################################################
module.exports = router;
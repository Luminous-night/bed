// ##############################################################
// REQUIRE MODULES
// ##############################################################
const express = require("express");
const controller = require("../controllers/guildController");
// ##############################################################
// CREATE ROUTER
// ##############################################################
const router = express.Router();

// ##############################################################
// GUILD RANKS
// ##############################################################

router.get("/ranks", controller.getAllGuildRanks);
router.post("/ranks", controller.createGuildRank);
router.put("/ranks/:id", controller.updateGuildRank);
router.post("/ranks/promote", controller.verifyUserAndDeterminePromotion, controller.checkAndPromoteGuildRank);

// ##############################################################
// MISSIONS
// ##############################################################

router.get("/missions", controller.getAllMissions);
router.post("/missions", controller.createMission);
router.put("/missions/:id", controller.updateMission);
router.post("/missions/complete", controller.verifyMissionsRemaining, controller.checkAndCompleteMissions);


// ##############################################################
// GUILD 
// ##############################################################

router.get("/", controller.getAllGuilds);
router.post("/:userId/join-guild/:guildId", controller.verifyUserAndGuild, controller.joinGuild);
router.get("/:guildId/users", controller.getUsersInGuild);

// ##############################################################
// LEADERBOARD
// ##############################################################




module.exports = router;

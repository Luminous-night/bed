// ##############################################################
// REQUIRE MODULES
// ##############################################################
const express = require('express');
const controller = require('../controllers/userController'); 
const exampleController= require('../controllers/exampleController')
const jwtMiddleware =require('../middlewares/jwtMiddleware')
const bcryptMiddleware =require('../middlewares/bcryptMiddleware')

// ##############################################################
// CREATE ROUTER
// ##############################################################
const router = express.Router();

// ##############################################################
// DEFINE ROUTES
// ##############################################################
router.post(
  "/register",
  controller.checkUsernameOrEmailExist,
  bcryptMiddleware.hashPassword,
  controller.register,
  jwtMiddleware.generateToken,
  jwtMiddleware.sendToken
);
router.get("/me", jwtMiddleware.verifyToken, controller.getMyProfile);
router.post(
  "/login",
  controller.login,
  bcryptMiddleware.comparePassword,
  jwtMiddleware.generateToken,
  jwtMiddleware.sendToken
);




//router.post("/", controller.checkUsernameConflictOnCreate, controller.createNewUser);
router.get('', controller.getAllUsers);
router.get('/:id', controller.getUserById);
router.put("/:id", controller.checkUsernameConflict, controller.updateUserById);


// ##############################################################
// EXPORT ROUTER
// ##############################################################
module.exports = router;
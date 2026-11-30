import express from 'express';
import { createUser, getAllUsers, getUserById, deleteUser, updateUser, logInUser,  } from '../controllers/user-controller.js';
import authorizationMiddleware from '../middlewares/auth.js';
import requireSelfOrAdmin from '../middlewares/require-self-or-admin.js';

const router = express.Router();

// REST API routes for user management
//READs
router.get("/", authorizationMiddleware, getAllUsers);            
router.get("/:id", authorizationMiddleware, getUserById);
router.post("/login", logInUser);              //Public route for user login

//CREATE
router.post("/", createUser);                  //Public route for creating a new user

//UPDATE
router.put("/:id", authorizationMiddleware, requireSelfOrAdmin, updateUser);

//DELETE
router.delete("/:id", authorizationMiddleware, requireSelfOrAdmin, deleteUser);

export default router;
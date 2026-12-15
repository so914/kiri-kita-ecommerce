const express=require("express");
const router=express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const rateLimit=createRateLimit();

const {createUser, getUsers, getUserById,updateUser,deleteUser}=require("../controllers/user.controller");

router.post("/",rateLimit,createUser);
router.get("/",rateLimit,getUsers);
router.get("/:id",rateLimit,getUserById);
router.put("/:id",rateLimit,updateUser);
router.delete("/:id",rateLimit,deleteUser);

module.exports=router;

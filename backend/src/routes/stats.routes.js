const express=require("express");
const router=express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const rateLimit=createRateLimit();

const {getStats}=require("../controllers/stats.controller");

router.get("/",rateLimit,getStats);

module.exports=router;

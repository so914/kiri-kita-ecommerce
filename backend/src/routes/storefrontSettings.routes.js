const express=require("express");
const router=express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const storeRateLimit=createRateLimit();

const {requireAdmin}=require("../middleware/auth");
const mediaUpload=require("../middleware/mediaUpload");
const {
    getAdminHomepageSettings,
    updateHomepageSettings,
    addInspirationMedia,
    deleteInspirationMedia,
}=require("../controllers/storefrontSettings.controller");

router.get("/",storeRateLimit,requireAdmin,getAdminHomepageSettings);
router.put("/",storeRateLimit,requireAdmin,updateHomepageSettings);
router.post("/media",storeRateLimit,requireAdmin,mediaUpload.array("media",12),addInspirationMedia);
router.delete("/media/:id",storeRateLimit,requireAdmin,deleteInspirationMedia);

module.exports=router;

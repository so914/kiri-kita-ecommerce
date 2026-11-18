const express=require("express");
const router=express.Router();

const {requireAdmin}=require("../middleware/auth");
const mediaUpload=require("../middleware/mediaUpload");
const {
    getAdminHomepageSettings,
    updateHomepageSettings,
    addInspirationMedia,
    deleteInspirationMedia,
}=require("../controllers/storefrontSettings.controller");

router.get("/",requireAdmin,getAdminHomepageSettings);
router.put("/",requireAdmin,updateHomepageSettings);
router.post("/media",requireAdmin,mediaUpload.array("media",12),addInspirationMedia);
router.delete("/media/:id",requireAdmin,deleteInspirationMedia);

module.exports=router;

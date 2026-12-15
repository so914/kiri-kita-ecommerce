const express=require("express");
const router=express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const storeRateLimit=createRateLimit();

const requireAuth=require("../middleware/auth");
const {getPublicHomepageSettings}=require("../controllers/storefrontSettings.controller");
const {subscribe}=require("../controllers/newsletter.controller");
const {
    listProducts,
    getProduct,
    saveReview,
    deleteReview,
    createOrder,
    myOrders,
}=require("../controllers/store.controller");

router.get("/products",storeRateLimit,listProducts);
router.get("/products/:id",storeRateLimit,getProduct);
router.get("/homepage-settings",storeRateLimit,getPublicHomepageSettings);
router.post("/newsletter",storeRateLimit,subscribe);
router.post("/products/:id/review",storeRateLimit,requireAuth,saveReview);
router.delete("/products/:id/review",storeRateLimit,requireAuth,deleteReview);

router.post("/orders",storeRateLimit,requireAuth,createOrder);
router.get("/orders",storeRateLimit,requireAuth,myOrders);

module.exports=router;

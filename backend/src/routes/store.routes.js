const express=require("express");
const rateLimit=require("express-rate-limit");
const router=express.Router();

const requireAuth=require("../middleware/auth");
const {getPublicHomepageSettings}=require("../controllers/storefrontSettings.controller");
const {momoCallback,orderPaymentStatus}=require("../controllers/payment.controller");
const {subscribe}=require("../controllers/newsletter.controller");
const {
    listProducts,
    getProduct,
    saveReview,
    deleteReview,
    createOrder,
    myOrders,
}=require("../controllers/store.controller");

const newsletterLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:10,
    standardHeaders:true,
    legacyHeaders:false,
    message:{success:false,code:"RATE_LIMIT",message:"Too many requests, try again in a few minutes"},
});

router.get("/products",listProducts);
router.get("/products/:id",getProduct);
router.get("/homepage-settings",getPublicHomepageSettings);
router.post("/newsletter",newsletterLimiter,subscribe);
router.post("/products/:id/review",requireAuth,saveReview);
router.delete("/products/:id/review",requireAuth,deleteReview);

router.post("/payments/momo/callback",momoCallback);
router.post("/orders",requireAuth,createOrder);
router.get("/orders",requireAuth,myOrders);
router.get("/orders/:id/payment-status",requireAuth,orderPaymentStatus);

module.exports=router;

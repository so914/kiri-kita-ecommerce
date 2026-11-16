const express=require("express");
const router=express.Router();

const requireAuth=require("../middleware/auth");
const {
    listProducts,
    getProduct,
    saveReview,
    deleteReview,
    createOrder,
    myOrders,
}=require("../controllers/store.controller");

router.get("/products",listProducts);
router.get("/products/:id",getProduct);
router.post("/products/:id/review",requireAuth,saveReview);
router.delete("/products/:id/review",requireAuth,deleteReview);

router.post("/orders",requireAuth,createOrder);
router.get("/orders",requireAuth,myOrders);

module.exports=router;

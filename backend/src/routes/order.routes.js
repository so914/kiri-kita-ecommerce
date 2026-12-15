const express = require("express");
const router = express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const rateLimit=createRateLimit();

const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    deleteOrder
} = require("../controllers/orders.controller");

router.post("/", rateLimit, createOrder);
router.get("/", rateLimit, getOrders);
router.get("/:id", rateLimit, getOrderById);
router.put("/:id", rateLimit, updateOrder);
router.delete("/:id", rateLimit, deleteOrder);

module.exports = router;

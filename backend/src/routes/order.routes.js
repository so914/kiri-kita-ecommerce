const express = require("express");
const router = express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const {allowRoles}=require("../middleware/auth");
const rateLimit=createRateLimit();

const {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    deleteOrder
} = require("../controllers/orders.controller");

router.post("/", rateLimit, allowRoles("admin"), createOrder);
router.get("/", rateLimit, getOrders);
router.get("/:id", rateLimit, getOrderById);
router.put("/:id", rateLimit, allowRoles("admin","agent"), updateOrder);
router.delete("/:id", rateLimit, allowRoles("admin"), deleteOrder);

module.exports = router;

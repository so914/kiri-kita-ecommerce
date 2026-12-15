const Order = require("../model/orders.model");
const { sendOrderStatusMail, notify } = require("../utils/mailer");

//creating order
async function createOrder(req, res) {
    try {
        const {user,products,totalAmount,shippingAddress,paymentMethod}=req.body||{};
        const order = await Order.create({user,products,totalAmount,shippingAddress,paymentMethod,currency:"XAF"});

        res.status(201).json({
            success: true,
            data: order,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

async function getOrders(req, res) {
    try {
        const orders = await Order.find()
            .populate("user")
            .populate("products.product");

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

async function getOrderById(req, res) {
    try {
        const order = await Order.findById(req.params.id)
            .populate("user")
            .populate("products.product");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "order not found",
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

async function updateOrder(req, res) {
    try {
        const body=req.body||{};
        const update={};
        if(typeof body.status==="string") update.status=body.status;
        if(typeof body.paymentStatus==="string") update.paymentStatus=body.paymentStatus;
        if(body.shippingAddress&&typeof body.shippingAddress==="object"&&!Array.isArray(body.shippingAddress)){
            const addressFields=["recipient","address","city","state","pincode","phone"];
            for(const field of addressFields){
                if(Object.hasOwn(body.shippingAddress,field)) update[`shippingAddress.${field}`]=body.shippingAddress[field];
            }
        }

        const previous = await Order.findById(req.params.id).select("status");

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            update,
            {
                //new: true,
                returnDocument: "after",
                runValidators: true,
            }
        )
            .populate("user")
            .populate("products.product");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "order not found",
            });
        }

        if (previous && previous.status !== order.status && order.user && order.user.email) {
            notify(sendOrderStatusMail(order, order.user));
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

async function deleteOrder(req, res) {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "order not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "order deleted successfully",
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
}

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    deleteOrder
};

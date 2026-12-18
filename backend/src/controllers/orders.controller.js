const Order = require("../model/orders.model");
const { sendOrderStatusMail, notify } = require("../utils/mailer");
const {roleOf}=require("../utils/admin");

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
        const body=req.body;
        if(!body||typeof body!=="object"||Array.isArray(body)){
            return res.status(400).json({success:false,message:"Invalid order update"});
        }

        const order=await Order.findById(req.params.id);
        if(!order){
            return res.status(404).json({success:false,message:"order not found"});
        }
        const previousStatus=order.status;

        if(roleOf(req.user)==="agent"){
            const allowedNext={
                pending:["confirmed","cancelled"],
                confirmed:["shipped","cancelled"],
                shipped:["delivered"],
                delivered:[],
                cancelled:[],
            };
            if(Object.keys(body).length!==1||!Object.hasOwn(body,"status")||!allowedNext[previousStatus]?.includes(body.status)){
                return res.status(403).json({success:false,code:"ROLE_FORBIDDEN",message:"Agents can only move orders to the next fulfillment status"});
            }
        }

        if(Object.hasOwn(body,"status")){
            const statuses=["pending","confirmed","shipped","delivered","cancelled"];
            if(typeof body.status!=="string"||!statuses.includes(body.status)){
                return res.status(400).json({success:false,message:"Invalid order status"});
            }
            order.status=body.status;
        }
        if(Object.hasOwn(body,"paymentStatus")){
            const paymentStatuses=["pending","paid","failed"];
            if(typeof body.paymentStatus!=="string"||!paymentStatuses.includes(body.paymentStatus)){
                return res.status(400).json({success:false,message:"Invalid payment status"});
            }
            order.paymentStatus=body.paymentStatus;
        }
        if(body.shippingAddress!==undefined){
            if(!body.shippingAddress||typeof body.shippingAddress!=="object"||Array.isArray(body.shippingAddress)){
                return res.status(400).json({success:false,message:"Invalid shipping address"});
            }
            const addressLimits={recipient:120,address:500,city:120,state:120,pincode:30,phone:40};
            for(const [field,maxLength] of Object.entries(addressLimits)){
                if(!Object.hasOwn(body.shippingAddress,field)) continue;
                const value=body.shippingAddress[field];
                if(typeof value!=="string"||value.length>maxLength){
                    return res.status(400).json({success:false,message:"Invalid shipping address"});
                }
                order.set(`shippingAddress.${field}`,value.trim());
            }
        }

        await order.save();
        await order.populate("user");
        await order.populate("products.product");

        if (previousStatus !== order.status && order.user && order.user.email) {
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

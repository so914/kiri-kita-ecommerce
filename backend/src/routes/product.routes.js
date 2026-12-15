const express=require("express");
const router=express.Router();
const createRateLimit=require("../middleware/storeRateLimit");
const rateLimit=createRateLimit();

const upload=require("../middleware/upload");
const {createProduct,getProducts,getProductById,updateProduct,deleteProduct}=require("../controllers/products.controller");

router.post("/",rateLimit,upload.array("images",5),createProduct);
router.get("/",rateLimit,getProducts);
router.get("/:id",rateLimit,getProductById);
router.put("/:id",rateLimit,upload.array("images",5),updateProduct);
router.delete("/:id",rateLimit,deleteProduct);

module.exports=router;

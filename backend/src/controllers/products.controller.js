const Product=require("../model/products.model");
const Review=require("../model/review.model");
const {removeImages}=require("../utils/files");

function uploadedPaths(req){
    return (req.files||[]).map((file)=>"/uploads/"+file.filename);
}

function productFields(body={}){
    const {
        promotionPercent,
        promotionStartsAt,
        promotionEndsAt,
        ...fields
    }=body;
    const hasPromotionFields=["promotionPercent","promotionStartsAt","promotionEndsAt"]
        .some((key)=>Object.hasOwn(body,key));

    if(hasPromotionFields){
        const promotionValues=[promotionPercent,promotionStartsAt,promotionEndsAt]
            .map((value)=>String(value||"").trim());

        fields.promotion=promotionValues.some(Boolean)
            ?{
                discountPercent:promotionPercent,
                startsAt:promotionStartsAt,
                endsAt:promotionEndsAt,
            }
            :undefined;
    }

    return fields;
}

async function createProduct(req,res) {
    const added=uploadedPaths(req);
    try{
        const product=await Product.create({...productFields(req.body),images:added});
        res.status(201).json({
            success:true,
            data:product,
        })
    }
    catch(error){
        removeImages(added);
        res.status(400).json({
            success:false,
            message:error.message,
        });
    }
}

async function getProducts(req,res) {
    try{
            const prods=await Product.find()
            res.status(200).json({
                success:true,
                count:prods.length,
                data:prods,
            })
        }
        catch(error){
            res.status(400).json({
                success:false,
                message:error.message,
            })
        }
}

async function getProductById(req,res){
    try{
        const prod=await Product.findById(req.params.id);
        if(!prod){
            return res.status(400).json({
                success:false,
                message:"product not found",
            });
        }
        res.status(200).json({
            success:true,
            data:prod,
        });

    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        })
    }
}

async function updateProduct(req,res) {
    const added=uploadedPaths(req);
    try{
        const prod=await Product.findById(req.params.id);
        if(!prod){
            removeImages(added);
            return res.status(404).json({
                success:false,
                message:"product not found",
            });
        }

        const {removeImages:toRemove,images,...fields}=productFields(req.body);
        const removed=[].concat(toRemove||[]).filter((item)=>prod.images.includes(item));
        const kept=prod.images.filter((item)=>!removed.includes(item));

        if(kept.length+added.length>5){
            removeImages(added);
            return res.status(400).json({
                success:false,
                message:"A product can have 5 images at most",
            });
        }

        prod.set(fields);
        prod.images=[...kept,...added];
        await prod.save();
        removeImages(removed);

        res.status(200).json({
            success:true,
            data:prod,
        });
    }
    catch(error){
        removeImages(added);
        res.status(400).json({
            success:false,
            message:error.message,
        })
    }
}

async function deleteProduct(req,res) {
    try{
        const prod=await Product.findByIdAndDelete(req.params.id);
        if(!prod){
            return res.status(404).json({
                success:false,
                message:"product not found",
            });

        }
        removeImages(prod.images);
        await Review.deleteMany({product:prod._id});
        res.status(200).json({
            success:true,
            message:"product deleted successfully",
        });
    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        });
    }
    
}

module.exports={createProduct,getProducts,getProductById,updateProduct,deleteProduct};

const mongoose=require("mongoose");
const Product=require("../model/products.model");
const StorefrontSettings=require("../model/storefrontSettings.model");
const {removeFiles}=require("../utils/files");
const {fail}=require("../utils/respond");
const {withActivePromotion}=require("../utils/promotions");

async function getPublicHomepageSettings(req,res){
    try{
        const settings=await StorefrontSettings.findOne({key:"homepage"})
            .populate({path:"heroProduct",select:"name images isavail"})
            .populate({path:"featuredProducts",select:"name price category stock images isavail promotion"})
            .lean();

        const heroProduct=settings?.heroProduct;
        const featuredProducts=(settings?.featuredProducts||[])
            .filter((product)=>product?.isavail&&product.images?.[0]);
        const now=new Date();

        res.status(200).json({
            success:true,
            data:{
                heroProduct:heroProduct?.isavail&&heroProduct.images?.[0]?heroProduct:null,
                featuredProducts:featuredProducts.map((product)=>withActivePromotion(product,now)),
                inspirationMedia:settings?.inspirationMedia||[],
            },
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"STOREFRONT_SETTINGS_LOAD_FAILED");
    }
}

async function getAdminHomepageSettings(req,res){
    try{
        const settings=await StorefrontSettings.findOne({key:"homepage"}).lean();
        res.status(200).json({
            success:true,
            data:{
                heroProductId:settings?.heroProduct?String(settings.heroProduct):"",
                featuredProductIds:(settings?.featuredProducts||[]).map(String),
                inspirationMedia:settings?.inspirationMedia||[],
            },
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"STOREFRONT_SETTINGS_LOAD_FAILED");
    }
}

async function updateHomepageSettings(req,res){
    const heroProductId=typeof req.body?.heroProductId==="string"?req.body.heroProductId:"";
    const rawFeaturedProductIds=req.body?.featuredProductIds;
    const featuredProductIds=Array.isArray(rawFeaturedProductIds)
        ?rawFeaturedProductIds
        :[];

    if(!mongoose.isValidObjectId(heroProductId)){
        return fail(res,400,"STOREFRONT_HERO_REQUIRED");
    }
    if(featuredProductIds.length!==4||featuredProductIds.some((id)=>typeof id!=="string"||!mongoose.isValidObjectId(id))){
        return fail(res,400,"STOREFRONT_FEATURED_COUNT");
    }
    if(new Set(featuredProductIds).size!==4){
        return fail(res,400,"STOREFRONT_FEATURED_DUPLICATES");
    }

    try{
        const productIds=Array.from(new Set([heroProductId,...featuredProductIds]));
        const products=await Product.find({
            _id:{$in:productIds},
            isavail:true,
            "images.0":{$exists:true},
        }).select("_id").lean();

        if(products.length!==productIds.length){
            return fail(res,400,"STOREFRONT_PRODUCTS_INVALID");
        }

        const productIdsByString=new Map(products.map((product)=>[String(product._id),product._id]));
        const heroProduct=productIdsByString.get(heroProductId);
        const featuredProducts=featuredProductIds.map((id)=>productIdsByString.get(id));

        let settings=await StorefrontSettings.findOne({key:"homepage"});
        if(!settings){
            settings=new StorefrontSettings({key:"homepage"});
        }
        settings.heroProduct=heroProduct;
        settings.featuredProducts=featuredProducts;
        await settings.save();

        res.status(200).json({
            success:true,
            data:{
                heroProductId:String(settings.heroProduct),
                featuredProductIds:settings.featuredProducts.map(String),
            },
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"STOREFRONT_SETTINGS_SAVE_FAILED");
    }
}

async function addInspirationMedia(req,res){
    const uploadedFiles=Array.isArray(req.files)?req.files:null;
    const files=uploadedFiles||[];
    const paths=files
        .filter((file)=>file&&typeof file.filename==="string")
        .map((file)=>"/uploads/"+file.filename);
    if(!uploadedFiles||files.length===0){
        return fail(res,400,"INSPIRATION_MEDIA_REQUIRED");
    }
    const supportedTypes=new Set(["image/jpeg","image/png","image/webp","video/mp4","video/webm"]);
    if(files.some((file)=>!file||typeof file.filename!=="string"||!supportedTypes.has(file.mimetype))){
        removeFiles(paths);
        return fail(res,400,"INSPIRATION_MEDIA_INVALID");
    }

    try{
        let settings=await StorefrontSettings.findOne({key:"homepage"});
        if(!settings){
            settings=new StorefrontSettings({key:"homepage"});
        }
        if(!Array.isArray(settings.inspirationMedia)){
            removeFiles(paths);
            return fail(res,500,"STOREFRONT_SETTINGS_SAVE_FAILED");
        }
        const totalMediaCount=settings.inspirationMedia.length+files.length;
        if(totalMediaCount>12){
            removeFiles(paths);
            return fail(res,400,"INSPIRATION_MEDIA_LIMIT");
        }

        settings.inspirationMedia.push(...files.map((file,index)=>({
            type:file.mimetype.startsWith("video/")?"video":"image",
            path:paths[index],
        })));
        await settings.save();

        res.status(201).json({
            success:true,
            data:settings.inspirationMedia,
        });
    }
    catch(error){
        removeFiles(paths);
        console.log(error);
        fail(res,500,"INSPIRATION_MEDIA_SAVE_FAILED");
    }
}

async function deleteInspirationMedia(req,res){
    try{
        const settings=await StorefrontSettings.findOne({key:"homepage"});
        if(!settings){
            return fail(res,404,"INSPIRATION_MEDIA_NOT_FOUND");
        }

        const index=settings.inspirationMedia.findIndex((media)=>String(media._id)===req.params.id);
        if(index<0){
            return fail(res,404,"INSPIRATION_MEDIA_NOT_FOUND");
        }

        const [removed]=settings.inspirationMedia.splice(index,1);
        await settings.save();
        removeFiles([removed.path]);

        res.status(200).json({
            success:true,
            data:settings.inspirationMedia,
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"INSPIRATION_MEDIA_DELETE_FAILED");
    }
}

module.exports={
    getPublicHomepageSettings,
    getAdminHomepageSettings,
    updateHomepageSettings,
    addInspirationMedia,
    deleteInspirationMedia,
};

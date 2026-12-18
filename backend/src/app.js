const express=require("express");
const cors=require("cors");
const userRoutes=require("./routes/user.routes");
const prodRoutes=require("./routes/product.routes");
const ordRoutes=require("./routes/order.routes");
const authRoutes=require("./routes/auth.routes");
const storeRoutes=require("./routes/store.routes");
const storefrontSettingsRoutes=require("./routes/storefrontSettings.routes");
const statsRoutes=require("./routes/stats.routes");
const {uploadsDir}=require("./utils/files");
const {requireRoles}=require("./middleware/auth");
const createRateLimit=require("./middleware/storeRateLimit");
const adminRateLimit=createRateLimit(300);

const app=express();

app.use(cors());
app.use(express.json());

app.use("/uploads",express.static(uploadsDir,{
    setHeaders:(res)=>{
        res.setHeader("X-Content-Type-Options","nosniff");
        res.setHeader("Cross-Origin-Resource-Policy","cross-origin");
    },
}));

app.get("/",(req,res)=>{
    res.json({
        success:true,
        message:"API running",
    });
});

app.use("/users",adminRateLimit,...requireRoles("admin"),userRoutes);

app.use("/products",adminRateLimit,...requireRoles("admin","agent"),prodRoutes);

app.use("/orders",adminRateLimit,...requireRoles("admin","agent"),ordRoutes);

app.use("/auth",authRoutes);

app.use("/store",storeRoutes);
app.use("/storefront-settings",storefrontSettingsRoutes);

app.use("/stats",adminRateLimit,...requireRoles("admin"),statsRoutes);

app.use((error,req,res,next)=>{
    let message=error.message;
    const isInspirationUpload=req.originalUrl.startsWith("/storefront-settings/media");
    if(error.code==="LIMIT_FILE_SIZE"){
        message=isInspirationUpload
            ?"Media file too large (50 MB maximum)"
            :"Image too large (5 MB maximum)";
    }
    if(error.code==="LIMIT_FILE_COUNT"||error.code==="LIMIT_UNEXPECTED_FILE"){
        message=isInspirationUpload
            ?"The inspiration gallery can contain 12 media files at most"
            :"A product can have 5 images at most";
    }
    res.status(400).json({success:false,message});
});

module.exports=app;

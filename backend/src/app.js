const express=require("express");
const cors=require("cors");
const userRoutes=require("./routes/user.routes");
const prodRoutes=require("./routes/product.routes");
const ordRoutes=require("./routes/order.routes");
const authRoutes=require("./routes/auth.routes");
const storeRoutes=require("./routes/store.routes");
const statsRoutes=require("./routes/stats.routes");
const {uploadsDir}=require("./utils/files");
const {requireAdmin}=require("./middleware/auth");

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

app.use("/users",requireAdmin,userRoutes);

app.use("/products",requireAdmin,prodRoutes);

app.use("/orders",requireAdmin,ordRoutes);

app.use("/auth",authRoutes);

app.use("/store",storeRoutes);

app.use("/stats",requireAdmin,statsRoutes);

app.use((error,req,res,next)=>{
    let message=error.message;
    if(error.code==="LIMIT_FILE_SIZE"){
        message="Image too large (5 MB maximum)";
    }
    if(error.code==="LIMIT_FILE_COUNT"||error.code==="LIMIT_UNEXPECTED_FILE"){
        message="A product can have 5 images at most";
    }
    res.status(400).json({success:false,message});
});

module.exports=app;

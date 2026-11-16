require("dotenv").config();

const app=require("./src/app");
const connectDB=require("./src/config/db");

const PORT=process.env.PORT || 5000;

async function startServer() {
    if(!process.env.JWT_SECRET){
        console.log("JWT_SECRET is missing in the environment");
        process.exit(1);
    }
    if(!process.env.MAIL_USER||!process.env.MAIL_PASS){
        console.log("MAIL_USER or MAIL_PASS is missing, emails will not be sent");
    }

    await connectDB();

    app.listen(PORT, ()=>{
        console.log(`Server is running: ${PORT}`);
    });
    
}

startServer();

const User=require("../model/user.model");
const {ROLES,roleOf}=require("../utils/admin");

function publicUser(user){
    const data=user.toObject?user.toObject():{...user};
    data.role=roleOf(user);
    return data;
}

//creating user
async function createUser(req,res) {
    try{
        const {name,email,phone,age,language}=req.body||{};
        const role=req.body?.role||"client";
        if(!ROLES.includes(role)){
            return res.status(400).json({success:false,code:"ROLE_INVALID",message:"Role must be admin, agent or client"});
        }
        const user=await User.create({name,email,phone,age,language,role});
        res.status(201).json({
            success:true,
            data:publicUser(user),
        })
    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        })
    }
    
}

async function getUsers(req,res) {
    try{
        const users=await User.find()
        res.status(200).json({
            success:true,
            count:users.length,
            data:users.map(publicUser)
        })
    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        })
    }
}

async function getUserById(req,res){
    try{
        const user=await User.findById(req.params.id);
        if(!user){
            return res.status(400).json({
                success:false,
                message:"user not found",
            });
        }
        res.status(200).json({
            success:true,
            data:publicUser(user),
        });

    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        })
    }
}

async function updateUser(req,res) {
    try{
        const allowedFields=["name","email","phone","age","language","role"];
        const update=Object.fromEntries(allowedFields
            .filter((field)=>Object.hasOwn(req.body||{},field))
            .map((field)=>[field,req.body[field]]));
        if(update.role!==undefined&&!ROLES.includes(update.role)){
            return res.status(400).json({success:false,code:"ROLE_INVALID",message:"Role must be admin, agent or client"});
        }
        if(update.role!==undefined&&String(req.params.id)===String(req.user?._id)&&update.role!=="admin"){
            return res.status(400).json({success:false,code:"ROLE_SELF_CHANGE",message:"You cannot remove your own administrator role"});
        }
        const user= await User.findByIdAndUpdate(req.params.id,update,{
            returnDocument: "after",
            runValidators:true,
        });
        if(!user){
            return res.status(404).json({
                success:false,
                message:"user not found",
            });
        }
        res.status(200).json({
            success:true,
            data:publicUser(user),
        });
    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        })
    }

}

async function deleteUser(req,res) {
    try{
        if(String(req.params.id)===String(req.user?._id)){
            return res.status(400).json({success:false,code:"ROLE_SELF_DELETE",message:"You cannot delete your own administrator account"});
        }
        const user=await User.findByIdAndDelete(req.params.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"user not found",
            });

        }
        res.status(200).json({
            success:true,
            message:"user deleted successfully",
        });
    }
    catch(error){
        res.status(400).json({
            success:false,
            message:error.message,
        });
    }
    
}

module.exports={createUser,getUsers,getUserById,updateUser,deleteUser};

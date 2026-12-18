const ROLES=Object.freeze(["admin","agent","client"]);

function bootstrapAdminEmail(){
    return String(process.env.ADMIN_EMAIL||process.env.MAIL_USER||"").trim().toLowerCase();
}

function roleOf(user){
    if(!user) return "client";
    // Keep the configured bootstrap account privileged while existing users are migrated.
    if(bootstrapAdminEmail()&&String(user.email||"").trim().toLowerCase()===bootstrapAdminEmail()){
        return "admin";
    }
    return ROLES.includes(user.role)?user.role:"client";
}

function isAdmin(user){
    return roleOf(user)==="admin";
}

module.exports={ROLES,roleOf,isAdmin};

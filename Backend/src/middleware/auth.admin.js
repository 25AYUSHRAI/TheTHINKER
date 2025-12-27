const jwt = require("jsonwebtoken");
const authAdmin = async (req,res,next)=>{
    try{
        const authHeader = req.headers.authorization;
        
        if(!authHeader ||  !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message:" authorization token missing",
            });
        }
        const token = authHeader.split(" ")[1];
        const decoded = await jwt.verify(token,process.env.JWT_KEY);
        if(!decoded.role == "admin"){
            return res.status(401).json({
                message:"access denied",
            });
        }
        req.admin = decoded;
        next();
    }
    catch(error){
        console.error(error.message);
        return res.status(401).json({
            message:"invalid or expired token",
        });
    }
}
module.exports = authAdmin;
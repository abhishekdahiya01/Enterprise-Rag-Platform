export const authorizeRoles = (...allowedRoles) =>{
    return (req, res, next) =>{
        try{
            //Check whether user is authenticated
            if(!req.user){
                return res.status(401).json({
                    success: false,
                    message: "Athentication required"
                });
            }

            //Check user role perission
            if(!allowedRoles.includes(req.user.role)){
                return res.status(403).json({
                    success: false,
                    message: "You don not have permission to access this resource"
                });
            }

            //User has permission
            next();

        }catch(error){
            console.error("Role Authorization Error:",error.message);
            
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };
};
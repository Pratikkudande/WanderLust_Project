const User = require("../models/user"); // Adjust the path as needed

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
}

module.exports.signup = async (req, res) => {
    try{
        let {username,email,password}=req.body;
        const newUser=new User({username,email});
        const registerUser=await User.register(newUser,password);
        console.log(registerUser);
        req.login(registerUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success","Successfully Signed Up! Please Login to Continue");
            res.redirect("/listing");
        });
        
    }catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
    }
}

module.exports.login = async (req,res)=>{
    req.flash("success","Welcome Back!");
    let redirectUrl = res.locals.redirectUrl || "/listing"; // Use saved redirect URL or default
    res.redirect(redirectUrl); // Redirect to the original URL or default

}
module.exports.logout =  (req, res) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "Logged out successfully!");
        res.redirect("/listing");
    });
}
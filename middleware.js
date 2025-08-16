const Listing = require("./models/listing");
const Review = require("./models/review");

const ExpressError=require("./utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("./schema.js");

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl; // Store the original URL
        req.flash("error", "You must be logged in to do that!");
        return res.redirect("/login");
    }
    next();
}
module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl; // Make it available in the response locals
    }
    next();
}

module.exports.isOwner = async (req, res, next) => {
        let {id}= req.params;
        const listing = await Listing.findById(id);
        if(!listing || !listing.owner._id.equals(res.locals.currentUser._id)) {
            req.flash("error", "You do not have permission to edit this listing!");
            return res.redirect(`/listing/${id}`);
        }
        next();
}  
module.exports.isReviewAuthor = async (req, res, next) => {
        let { id,reviewId}= req.params;
        const review = await Review.findById(reviewId);
        if(!review || !review.author._id.equals(res.locals.currentUser._id)) {
            req.flash("error", "You do not have permission to edit this review!");
            return res.redirect(`/listing/${id}`);
        }
        next();
} 

module.exports.validateListing=(req,res,next)=>{
    if (!req.body || !req.body.listing) {
        throw new ExpressError(400, "Invalid listing data.");
    }
    let {error}=listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(404,errMsg);
    }else{
        next();
    }
}

module.exports.validateReview=(req,res,next)=>{
    if (!req.body || !req.body.review) {
        throw new ExpressError(400, "Invalid review data.");
    }
    let {error}=reviewSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(404,errMsg);
    }else{
        next();
    }
}
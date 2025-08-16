const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.createReview =async (req, res) => {
    let listing= await Listing.findById(req.params.id);
    let newReview =new Review(req.body.review);

    newReview.author = req.user._id; // Set the author to the current user
    
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    console.log("New Review Saved");
    req.flash("success", "Successfully Created New Review!");
    // Redirect to the listing page after creating the review
    res.redirect(`/listing/${listing._id}`);
}
module.exports.deleteReview = async(req,res)=>{
    let {id,reviewId}=req.params;
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
    await Review.findByIdAndDelete(reviewId);
    req.flash("success","Successfully Deleted Review!");
    // Redirect to the listing page after deleting the review
    res.redirect(`/listing/${id}`);
}
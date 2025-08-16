const { response } = require("express");
const Listing = require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });


module.exports.index=async (req,res)=>{
    const allListing=  await Listing.find({});
    res.render("listings/index",{allListing});
}

module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new.ejs");
}

module.exports.showListing=async (req,res)=>{
    let {id}= req.params;
    const listing = await Listing.findById(id).populate({path:"reviews", populate:{path:"author"}}).populate("owner");
    if(!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listing");
    }
    console.log(listing);
    res.render("listings/show",{listing});
}
module.exports.createListing=async (req,res,next)=>{
    // let {title,description,image,price,country,location}= req.body; 
        let coordinate= await geocodingClient.forwardGeocode({
            query: req.body.listing.location, // Use the location from the form
            limit: 2
        })
       .send()

       
        let url=req.file.path; // Get the file path from the uploaded file
        let filename=req.file.filename; // Get the file name from the uploaded file
    
         const newlisting=new Listing(req.body.listing)
         newlisting.owner=req.user._id; // Set the owner to the logged-in user
         newlisting.image={
           url, 
           filename
         };
         let savedListings=newlisting.geometry=coordinate.body.features[0].geometry;
         console.log(savedListings);
         await newlisting.save();
         req.flash("success","Successfully Created New Listing!");
         res.redirect("/listing");
        

}
module.exports.renderEditForm=async (req,res)=>{
    let {id}= req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listing");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl=originalImageUrl = originalImageUrl.replace("/upload/", "/upload/w_250/"); // Adjust the URL to scale the image
    res.render("listings/edit.ejs",{listing,originalImageUrl});
}
module.exports.updateListing=async (req, res) => {

    let { id } = req.params;
    let listing=await Listing.findByIdAndUpdate(id, req.body.listing, { runValidators: true, new: true });
    if(typeof req.file!="undefined"){
    let url=req.file.path; 
    let filename=req.file.filename; 
    listing.image={
           url, 
           filename
    };
    }
    await listing.save();
    req.flash("success", "Successfully Updated Listing!");
    // Redirect to the updated listing page after updating
    res.redirect(`/listing/${id}`);
}
module.exports.deleteListing=async(req,res)=>{
    let {id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Successfully Deleted Listing!");
    // Redirect to the index page after deletion
    res.redirect("/listing");
}
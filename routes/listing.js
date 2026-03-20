const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const { create } = require("../models/review.js");
const {isloggedIn, isOwner, validateListing} = require("../midleware.js");


//Index routing
router.get("/",wrapAsync( async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
}));

//New route
router.get("/new", isloggedIn, (req, res) => {
    res.render("listings/new.ejs");
});


//Show route
router.get("/:id", wrapAsync(async (req, res)=> {
    let { id } = req.params;
    const listing = await Listing.findById(id)
    .populate("reviews")
    .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", {listing});

}));

//Create route
router.post("/",
    isloggedIn,
    validateListing,
    wrapAsync(async (req, res, next)=>{
    // let {title, description, image, price, country, location} = req.body;
//    let listing = req.body.listing;
    // if(!req.body.listing){
    //     throw new ExpressError(400, "send valid data for listing");
    // }    
   const newListing = new Listing(req.body.listing);
   newListing.owner = req.user._id;
   await newListing.save();
   req.flash("success", "New Listing created successfully");
   res.redirect("/listings");
  
})); 
 
//Edit route
router.get("/:id/edit", isloggedIn, isOwner, wrapAsync(async (req, res)=>{
  let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/edit.ejs", {listing});
}));

//Update Route
router.put("/:id",
    isloggedIn,
    isOwner,
    validateListing,
    wrapAsync(async (req, res)=>{
   let {id} = req.params;
   await Listing.findByIdAndUpdate(id, {...req.body.listing});
   req.flash("success", "Listing updated successfully");
   res.redirect(`/listings/${id}`);
}));

//Delete route
router.delete("/:id", isloggedIn, isOwner, wrapAsync(async (req, res)=>{
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing deleted successfully");
    res.redirect("/listings");
}));

module.exports = router;

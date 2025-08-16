const express=require("express");
const app=express();
if(process.env.NODE_ENV !== "production") { 
    require("dotenv").config();
}

const mongoose=require("mongoose");

const methodOverride=require("method-override");

app.use(methodOverride("_method"));

const ejsMate=require("ejs-mate");

// require wrapAsync.js to handel error
const wrapAsync=require("./utils/wrapAsync.js");
// Require express error class
const ExpressError=require("./utils/ExpressError.js");

const {listingSchema,reviewSchema}=require("./schema.js");

const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const User = require("./models/user.js");

app.engine('ejs', ejsMate);

const path=require("path");
const { error } = require("console");

app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));

app.use(express.urlencoded({extended:true}));
app.use(express.json());

app.use(express.static(path.join(__dirname,"/public")));

const session = require("express-session");
const MongoStore=require('connect-mongo');
const flash=require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");


// Importing the routes
const listingRouter= require("./routes/listing.js");
const reviewRouter= require("./routes/review.js");
const usersRouter = require("./routes/user.js");

// const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";
const dbUrl=process.env.ATLASDB_URL;

main().then(()=>{
    console.log("Connected To DB");
})
.catch((err)=>{
    console.log(err);
})

async function main() {
    await mongoose.connect(dbUrl);
}
app.use(express.static(path.join(__dirname, "public")));

const store=MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:process.env.SECRET
    },
    touchAfter:24*3600,
});
store.on("error",function(e){
    console.log("Session Store Error",e);
});
const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000, // 7 days
        maxAge:7*24*60*60*1000, // 7 days
        httpOnly:true, // Prevents client-side scripts from accessing the cookie

    }
}



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));    

//below two lines are used to serialize and deserialize the user
// This is necessary for persistent login sessions
     
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());   

// middleware to set flash messages
app.use((req,res,next)=>{
    res.locals.error = req.flash("error") || "";
    res.locals.success = req.flash("success") || "";
    res.locals.currentUser = req.user || null; // Set currentUser to the logged-in user or null
    next();
})



app.use("/listing",listingRouter);
app.use("/listing/:id/reviews",reviewRouter);
app.use("/",usersRouter);


app.all(/./, (req,res,next)=>{
    next(new ExpressError(404,"Page Not Found!"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong"}=err;
    res.status(statusCode).render("error.ejs",{err});
     
})

app.listen(8080,()=>{
    console.log('Server is listening To Port 8080');
})
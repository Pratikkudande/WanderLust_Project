const express = require("express");
const router = express.Router();
router.get("/" ,(req,res)=>{
    res.send("Welcome to the User Profile");
});
router.get("/:id" ,(req,res)=>{
    res.send("Welcome to the User Profile" + req.params.id);
});
router.post("/" ,(req,res)=>{
    res.send("User Created");
});
router.delete("/:id" ,(req,res)=>{
    res.send("User Deleted" + req.params.id);
});
module.exports = router;
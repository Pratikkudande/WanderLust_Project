const express= require("express")
const app=express();
const users=require("./routes/user.js");

app.get("/" ,(req,res)=>{
    res.send("Welcome to the Wanderlust App");
});

app.use("/users",users);


// Posts routes
app.get("/posts", (req, res) => {
    res.send("Welcome to the Posts");
});
app.get("/posts/:id", (req, res) => {
    res.send("Viewing Post " + req.params.id);
});
app.post("/posts", (req, res) => {
    res.send("Post Created");
});
app.delete("/posts/:id", (req, res) => {
    res.send("Post Deleted " + req.params.id);
});

app.listen(3000,()=>{
    console.log("Server is running on port 3000");
});

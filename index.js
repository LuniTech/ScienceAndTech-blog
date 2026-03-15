require ('dotenv').config();
const methodOverride = require('method-override');

const express = require("express")
let App = new express();
/*App.use(express.static("Static"))*/
mongoose = require("mongoose")
App.set('view engine', 'ejs');
App.use(express.urlencoded({extended : true })) //allows us to read from the actuall file
App.use(methodOverride('_method'));
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((error) => console.error('Connection error:', error));
console.log("We connected to the database!")

// 1. Define schema FIRST
const postSchema = new mongoose.Schema({
    title: String,
    content: String,
    createdAt: { type: Date, default: Date.now },
    thumbnailUrl: String,
    description: String
});

// 2. Create model from schema
const Post = mongoose.model('Post', postSchema);



/*App.get("/", (req,res) => {res.render("index")})*/
App.listen(5000, ()=>{console.log("Now listening to port 5000")})

//Here I'm creating a path for new 

App.get("/posts/new", (req, res) => {
    res.render("new");
});

App.post('/posts', async (req, res) => {
    try {
        // Check password
        if (req.body.password === process.env.ADMIN_PASSWORD) {
            // Remove password so it doesn't try to save to the database
            delete req.body.password;
console.log(req.body)

            // Create the post
            const newPost = await Post.create(req.body);
            console.log("New post created:", newPost);
            res.send("Article created! Check your database.");
        } else {
            // Wrong password – send an error response
            res.status(401).send(`
        <h2>Incorrect password</h2>
        <p>Article not created.</p>
        <a href="/posts/new">Try again</a>
    `);
        }
    } catch (err) {
        console.error("Error:", err);
        res.status(500).send("Error creating article");
    }
});

App.get("/", async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 }); // newest first
        res.render("public-index", { posts });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});


// SO this is how we will create and view individual articles 

// Show single post
App.get("/posts/:id", async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).send("Post not found");
        }
        res.render("show", { post });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading article");
    }
});

//DELETION LOGIC 


// DELETE route with password check
App.delete('/posts/:id', async (req, res) => {
    try {
        // Check password from form
        if (req.body.password !== process.env.ADMIN_PASSWORD) {
            return res.status(401).send('Incorrect password. <a href="/">Go back</a>');
        }
        
        await Post.findByIdAndDelete(req.params.id);
        console.log(`Deleted post: ${req.params.id}`);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error deleting article');
    }
});

// ADMIN AREA ONLY

App.get("/admin", async (req, res) => {
    // optionally add HTTP basic auth here
    const posts = await Post.find().sort({ createdAt: -1 });
    res.render("admin/index", { posts });   // your admin template
});

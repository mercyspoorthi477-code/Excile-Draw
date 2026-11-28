const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected Successfully"))
.catch(err => console.log(err));

app.use("/api/drawings", require("./routes/drawingRoutes"));

app.get("/", (req, res) => {
    res.send("ExceliDraw Backend is Running!");
});

app.listen(5001, () => {
    console.log("Server running on port 5001");
});
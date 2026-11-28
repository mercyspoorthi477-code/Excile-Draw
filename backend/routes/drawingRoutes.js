const express = require("express");
const router = express.Router();

const Drawing = require("../models/Drawing");

router.post("/save", async (req, res) => {
    try {
        const { name, image } = req.body;

        const drawing = new Drawing({ name, image });
        await drawing.save();

        res.status(201).json({
            message: "Drawing saved successfully!",
            drawing
        });
    } catch (error) {
        console.log("Save error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// GET ALL DRAWINGS
router.get("/", async (req, res) => {
    try {
        const drawings = await Drawing.find();

        res.json(drawings);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// DELETE DRAWING
router.delete("/:id", async (req, res) => {
    try {
        const deleted = await Drawing.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "Drawing not found" });
        }

        res.json({ message: "Deleted successfully" });
    } catch (error) {
        console.log("Delete error:", error.message);
        res.status(500).json({ message: "Delete failed" });
    }
});

module.exports = router;
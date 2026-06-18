const Book = require("../models/Book")
const fs = require("fs")
const path = require("path")
const mongoose = require("mongoose")

// Helper: delete locally uploaded file on failure
const cleanupFile = (req) => {
    if (!req.file) return
    if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
    }
}

exports.addBook = async (req, res) => {
    try {
        console.log("BODY :", req.body)
        console.log("FILE :", req.file)
        console.log(JSON.stringify(req.file, null, 2))

        if (!req.file) {
            return res.status(400).json({ message: "Image is required" })
        }

        const { title, author, genre, price } = req.body

        if (!title || !author) {
            cleanupFile(req)
            return res.status(400).json({ message: "Title and Author required" })
        }

        const book = await Book.create({
            title,
            author,
            genre,
            price,
            image: "/uploads/" + path.basename(req.file.path)
        })

        return res.status(201).json({
            success: true,
            message: "Book added successfully",
            book
        })

    } catch (err) {
        console.error("FULL ERROR => ", err)
        cleanupFile(req)
        return res.status(500).json({ success: false, message: err.message })
    }
}

exports.getAllBooks = async (req, res) => {
    try {
        const books = await Book.find()
        return res.status(200).json({ message: "All Books", books })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: err.message })
    }
}

exports.getBookById = async (req, res) => {
    try {
        // Validate ObjectId format first
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid book ID format" })
        }

        const book = await Book.findById(req.params.id)

        if (!book) {
            return res.status(404).json({ message: "Book Not Found" })
        }

        return res.status(200).json({ message: "Book Details", book })

    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: err.message })
    }
}

exports.updateBook = async (req, res) => {
    try {
        // Validate ObjectId format first
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid book ID format" })
        }

        const book = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )

        if (!book) {
            return res.status(404).json({ message: "Book Not Found" })
        }

        return res.status(200).json({ message: "Book Updated Successfully", book })

    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: err.message })
    }
}

exports.deleteBook = async (req, res) => {
    try {
        // Validate ObjectId format first
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid book ID format" })
        }

        const book = await Book.findByIdAndDelete(req.params.id)

        if (!book) {
            return res.status(404).json({ message: "Book Not Found" })
        }

        return res.status(200).json({ message: "Book Deleted Successfully" })

    } catch (err) {
        console.error("FULL ERROR:", err)
        return res.status(500).json({ message: err.message })
    }
}
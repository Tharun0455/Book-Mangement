require("dotenv").config()
const express = require("express")
const path = require("path")
const app = express()

const connectDb = require("./config/db")

const bookRoute = require("./router/bookRoute")
const authRoute = require("./router/authRouter")

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve uploaded images as static files: GET /uploads/<filename>
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

connectDb()

app.use("/api/v1", bookRoute)
app.use("/api/v1/auth", authRoute)

app.get("/", (req, res) => {
    res.send("Book Management API Running")
})

// Unmatched route handler (404 JSON)
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: "API Route Not Found"
    })
})

const errorMiddleware = require("./middleware/errorMiddleware")
app.use(errorMiddleware)

const PORT = process.env.PORT || 3002
const server = app.listen(PORT, () => {
    console.log(`Server Started on port ${PORT}`)
})

module.exports = server
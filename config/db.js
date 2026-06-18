const mongoose = require("mongoose")

const connectDb = async () => {
    try {
        const connUri = process.env.MONGO_URI || "mongodb+srv://tharunnaidu045_db_user:tharun123@cluster0.houeqxf.mongodb.net/bookdb"
        await mongoose.connect(connUri)
        console.log("Database Connected")
    } catch (err) {
        console.error("Database Connection Error:", err)
        process.exit(1)
    }
}

module.exports = connectDb
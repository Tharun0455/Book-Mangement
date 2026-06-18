const cloudinary = require("cloudinary").v2

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dqdpxqw0v",
    api_key: process.env.CLOUDINARY_API_KEY || "378395698772294",
    api_secret: process.env.CLOUDINARY_API_SECRET || "0mrONJgCngVOdS4aVJlRs-ZBaYc"
})

module.exports = cloudinary
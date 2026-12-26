
import { v2 as cloudinary } from "cloudinary";
import { rm } from "node:fs/promises";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_APIKEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

const uploadCloudinary = async (filePath) => {
  if (!filePath) {
    throw new Error("A file path is required for Cloudinary upload");
  }

  try {
    const uploadResult = await cloudinary.uploader.upload(filePath, {
      resource_type: "image",
    });

    return uploadResult.secure_url;

  } catch (error) {
    console.log("CLOUDINARY UPLOAD ERROR:", error.message);
    throw error;

  } finally {
    try {
      await rm(filePath, { force: true });
    } catch (error) {
      console.log("TEMP FILE CLEANUP ERROR:", error.message);
    }
  }
};

export default uploadCloudinary;

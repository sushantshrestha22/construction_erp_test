import { FileSystemStoredFile } from "nestjs-form-data";
import sharp from "sharp";
import * as fs from "fs";
import { Logger } from "@nestjs/common";
import * as path from "path";
import { v4 as uuidv4 } from "uuid";
import { compressVideo, getOptimalCompressionSettings } from "./videoCompressor";

require("dotenv").config();

const logger = new Logger('FileService');

export default async function getFileName(
    file: FileSystemStoredFile | string | undefined,
    entity: string = 'misc'
): Promise<string | null> {
    if (!file) return null;

    if (file instanceof FileSystemStoredFile) {
        const fileName = file.originalName;
        const fileExtension = path.extname(fileName).toLowerCase();
        const uniqueId = uuidv4();
        const destFilename = `${uniqueId}${fileExtension}`;
        const entityDir = path.join(process.cwd(), 'public', entity);
        const destFilePath = path.join(entityDir, destFilename);

        // Ensure the entity directory exists
        if (!fs.existsSync(entityDir)) {
            fs.mkdirSync(entityDir, { recursive: true });
        }


            // Handle document files (PDF, DOC, DOCX) and SVG - just copy without processing
            if (['.pdf', '.doc', '.docx', '.svg'].includes(fileExtension)) {
                const inputBuffer = fs.readFileSync(file.path);
                const fileSizeInMB = inputBuffer.length / (1024 * 1024);

                // Check file size limit for documents (5MB)
                if (fileSizeInMB > 5) {
                    logger.error(`❌ File too large: ${fileSizeInMB.toFixed(2)}MB. Maximum allowed is 5MB for ${fileExtension} files`);
                    throw new Error(`File size ${fileSizeInMB.toFixed(2)}MB exceeds 5MB limit for ${fileExtension} files`);
                }

                fs.copyFileSync(file.path, destFilePath);
                logger.log(`✅ ${fileExtension.toUpperCase()} file saved: ${fileName} → ${destFilePath} (${fileSizeInMB.toFixed(2)}MB)`);
                return `${entity}/${destFilename}`;
            }
        try {
            if (fileExtension === '.mp4' || fileExtension === '.mov' || fileExtension === '.avi' || fileExtension === '.mkv') {
                // For video files, compress them for better performance
                const inputBuffer = fs.readFileSync(file.path);
                const fileSizeInMB = inputBuffer.length / (1024 * 1024);

                logger.log(`Original video size: ${fileSizeInMB.toFixed(2)} MB`);

                // Use temporary file for compression
                const tempOutputPath = path.join(entityDir, `temp_${uniqueId}.mp4`);

                try {
                    // Get optimal compression settings based on file size
                    const compressionOptions = getOptimalCompressionSettings(fileSizeInMB);

                    await compressVideo(file.path, tempOutputPath, compressionOptions);

                    // Check compressed file size
                    const compressedBuffer = fs.readFileSync(tempOutputPath);
                    const compressedSizeInMB = compressedBuffer.length / (1024 * 1024);
                    const reduction = ((fileSizeInMB - compressedSizeInMB) / fileSizeInMB * 100).toFixed(2);

                    // Move compressed file to final destination
                    const finalOutputPath = path.join(entityDir, `${uniqueId}.mp4`);
                    fs.renameSync(tempOutputPath, finalOutputPath);

                    logger.log(`✅ Video compressed: ${fileSizeInMB.toFixed(2)}MB → ${compressedSizeInMB.toFixed(2)}MB (${reduction}% reduction)`);
                    return `${entity}/${uniqueId}.mp4`;
                } catch (compressionError) {
                    // Clean up temp file if it exists
                    if (fs.existsSync(tempOutputPath)) {
                        fs.unlinkSync(tempOutputPath);
                    }

                    // If compression fails, fall back to copying original file
                    const errorMsg = (compressionError as Error).message;
                    logger.warn(`⚠️ Video compression failed: ${errorMsg} - Using original file`);

                    fs.copyFileSync(file.path, destFilePath);
                    logger.log(`✅ Video file saved (uncompressed): ${fileName} → ${destFilePath} (${fileSizeInMB.toFixed(2)}MB)`);
                    return `${entity}/${destFilename}`;
                }
            }

            // Image compression logic (unchanged)
            const inputBuffer = fs.readFileSync(file.path);
            const fileSizeInMB = inputBuffer.length / (1024 * 1024);

            logger.log(`Original file size: ${fileSizeInMB.toFixed(2)} MB`);

            let sharpInstance = sharp(inputBuffer);
            const metadata = await sharp(inputBuffer).metadata();
            const { width } = metadata;

            // Simple compression algorithm based on file size
            let quality = 85;
            let maxWidth = width;

            if (fileSizeInMB > 5) {
                // Large files: Reduce size and quality aggressively
                quality = 70;
                maxWidth = Math.min(1200, width || 1200);
            } else if (fileSizeInMB > 2) {
                // Medium files: Moderate compression
                quality = 80;
                maxWidth = Math.min(1600, width || 1600);
            } else if (fileSizeInMB > 1) {
                // Small-medium files: Light compression
                quality = 90;
                maxWidth = Math.min(1920, width || 1920);
            }

            // Resize if needed
            if (width && width > maxWidth) {
                sharpInstance = sharpInstance.resize(maxWidth);
            }

            // Apply format-specific compression
            if (fileExtension === ".png") {
                sharpInstance = sharpInstance.png({ quality: Math.min(quality, 90), compressionLevel: 9 });
            } else if (fileExtension === ".webp") {
                sharpInstance = sharpInstance.webp({ quality });
            } else if (fileExtension === ".jpeg" || fileExtension === ".jpg") {
                sharpInstance = sharpInstance.jpeg({ quality, mozjpeg: true });
            } else {
                // Convert unsupported image formats to JPEG
                sharpInstance = sharpInstance.jpeg({ quality, mozjpeg: true });
            }

            await sharpInstance.toFile(destFilePath);

            // Check results
            const compressedBuffer = fs.readFileSync(destFilePath);
            const compressedSizeInMB = compressedBuffer.length / (1024 * 1024);
            const reduction = ((fileSizeInMB - compressedSizeInMB) / fileSizeInMB * 100).toFixed(2);

            logger.log(`✅ Compressed: ${fileSizeInMB.toFixed(2)}MB → ${compressedSizeInMB.toFixed(2)}MB (${reduction}% reduction)`);

            return `${entity}/${destFilename}`;
        } catch (error) {
            logger.error(`❌ File processing failed: ${(error as Error).message}`);
            return null;
        }
    } else {
        return file;
    }
}
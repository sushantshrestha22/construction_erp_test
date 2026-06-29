import { Logger } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";

const logger = new Logger('VideoCompressor');

// Set the FFmpeg path to the bundled binary
if (ffmpegPath) {
    ffmpeg.setFfmpegPath(ffmpegPath);
}

export interface CompressionOptions {
    quality?: 'low' | 'medium' | 'high';
    bitrate?: string;
    scale?: string;
    fps?: number;
    maxDuration?: number; // Maximum duration in seconds
}

/**
 * Compress video file using fluent-ffmpeg with bundled FFmpeg
 * @param inputPath - Path to the input video file
 * @param outputPath - Path where the compressed video will be saved
 * @param options - Compression options
 * @returns Promise that resolves when compression is complete
 */
export async function compressVideo(
    inputPath: string,
    outputPath: string,
    options: CompressionOptions = {}
): Promise<void> {
    return new Promise((resolve, reject) => {
        try {
            // Default compression settings for high quality with good compression
            const defaultOptions = {
                quality: 'high',
                bitrate: '2500k',
                scale: '1920:-1', // Maintain aspect ratio, max width 1920px
                fps: 30,
                maxDuration: 25, // Default to 25 seconds maximum
                ...options
            };

            logger.log(`Starting video compression: ${path.basename(inputPath)}`);
            logger.log(`Compression settings: ${JSON.stringify(defaultOptions)}`);

            const command = ffmpeg(inputPath)
                .videoCodec('libx264')
                .audioCodec('aac')
                .videoBitrate(defaultOptions.bitrate)
                .audioBitrate('192k')
                .fps(defaultOptions.fps)
                .videoFilters(`scale=${defaultOptions.scale}:flags=lanczos`);

            // Trim video to maximum duration if specified
            if (defaultOptions.maxDuration) {
                command.duration(defaultOptions.maxDuration);
                logger.log(`Video will be trimmed to ${defaultOptions.maxDuration} seconds`);
            }

            command.outputOptions([
                '-preset', 'slow',          // Higher quality encoding (slower but better quality)
                '-crf', '18',              // Lower CRF for higher quality (18 = very high quality)
                '-maxrate', '3000k',       // Higher maximum bitrate
                '-bufsize', '6000k',       // Larger buffer size for quality
                '-movflags', '+faststart', // Enable fast start for web streaming
                '-pix_fmt', 'yuv420p',     // Ensure compatibility
                '-profile:v', 'high',      // Use high profile for better compression
                '-level', '4.0'            // H.264 level for better quality
            ])
                .on('start', (commandLine) => {
                    logger.log(`FFmpeg command: ${commandLine}`);
                })
                .on('progress', (progress) => {
                    if (progress.percent) {
                        logger.log(`Video compression progress: ${Math.round(progress.percent)}%`);
                    }
                })
                .on('end', () => {
                    logger.log('✅ Video compression completed successfully');
                    resolve();
                })
                .on('error', (err) => {
                    logger.error(`❌ Video compression failed: ${err.message}`);
                    reject(err);
                })
                .save(outputPath);
        } catch (error) {
            logger.error(`❌ Video compression setup failed: ${(error as Error).message}`);
            reject(error);
        }
    });
}

/**
 * Get optimal compression settings based on video file size
 * @param fileSizeInMB - Size of the video file in MB
 * @returns Optimal compression options
 */
export function getOptimalCompressionSettings(fileSizeInMB: number): CompressionOptions {
    if (fileSizeInMB > 100) {
        // Very large files: High quality with reasonable compression
        return {
            quality: 'high',
            bitrate: '2000k',
            scale: '1920:-1',
            fps: 30,
            maxDuration: 25
        };
    } else if (fileSizeInMB > 50) {
        // Large files: Very high quality
        return {
            quality: 'high',
            bitrate: '2500k',
            scale: '1920:-1',
            fps: 30,
            maxDuration: 25
        };
    } else if (fileSizeInMB > 20) {
        // Medium files: Premium quality
        return {
            quality: 'high',
            bitrate: '3000k',
            scale: '1920:-1',
            fps: 30,
            maxDuration: 25
        };
    } else {
        // Small files: Maximum quality
        return {
            quality: 'high',
            bitrate: '3500k',
            scale: '1920:-1',
            fps: 30,
            maxDuration: 25
        };
    }
}

/**
 * Check if a file is a supported video format
 * @param filePath - Path to the file
 * @returns True if the file is a supported video format
 */
export function isSupportedVideoFormat(filePath: string): boolean {
    const supportedExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv'];
    const extension = path.extname(filePath).toLowerCase();
    return supportedExtensions.includes(extension);
}

/**
 * Get file size in MB
 * @param filePath - Path to the file
 * @returns File size in MB
 */
export function getFileSizeInMB(filePath: string): number {
    const stats = fs.statSync(filePath);
    return stats.size / (1024 * 1024);
}
import * as fs from 'fs';
import * as path from 'path';
import { Logger } from "@nestjs/common";

/**
 * Deletes a file from the public directory
 * @param filePath - The relative file path from the public directory (e.g., 'events/image.jpg')
 * @returns boolean - true if file was deleted, false otherwise
 */

const logger = new Logger('DeleteFileUtil');
export function deleteFile(filePath: string): boolean {
    if (!filePath) {
        return false;
    }

    try {
        const fullPath = path.join(process.cwd(), 'public', filePath);

        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            logger.log(`Successfully deleted file: ${filePath}`);
            return true;
        } else {
            logger.warn(`File not found: ${filePath}`);
            return false;
        }
    } catch (error) {
        logger.error(`Failed to delete file ${filePath}: ${(error as Error).message}`);
        return false;
    }
}
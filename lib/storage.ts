import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

export interface StorageService {
    upload(file: Buffer, filename: string, mimetype: string): Promise<string>;
    getUrl(filename: string): string;
    delete(filename: string): Promise<void>;
}

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export class LocalStorageService implements StorageService {
    async upload(
        file: Buffer,
        filename: string,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _mimetype: string
    ): Promise<string> {
        if (!existsSync(UPLOAD_DIR)) {
            await mkdir(UPLOAD_DIR, { recursive: true });
        }

        const uniqueName = `${Date.now()}-${filename}`;
        const filePath = path.join(UPLOAD_DIR, uniqueName);
        await writeFile(filePath, file);

        return `/uploads/${uniqueName}`;
    }

    getUrl(filename: string): string {
        return `/uploads/${filename}`;
    }

    async delete(filename: string): Promise<void> {
        const filePath = path.join(UPLOAD_DIR, filename);
        const { unlink } = await import("fs/promises");
        await unlink(filePath);
    }
}

// Factory — switch implementations here when adding Google Drive
let storageInstance: StorageService | null = null;

export function getStorage(): StorageService {
    if (!storageInstance) {
        storageInstance = new LocalStorageService();
    }
    return storageInstance;
}

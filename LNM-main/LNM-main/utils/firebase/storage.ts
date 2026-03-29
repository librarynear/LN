import { storage } from './client';
import {
  ref,
  uploadBytes,
  deleteObject,
  getDownloadURL,
  listAll,
  getBytes,
} from 'firebase/storage';

export class FirebaseStorageService {
  // Upload a file
  static async uploadFile(
    bucketPath: string,
    fileName: string,
    file: File | Blob
  ): Promise<string> {
    try {
      const fileRef = ref(storage, `${bucketPath}/${fileName}`);
      const snapshot = await uploadBytes(fileRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);
      return downloadUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  // Get download URL for a file
  static async getFileUrl(bucketPath: string, fileName: string): Promise<string> {
    try {
      const fileRef = ref(storage, `${bucketPath}/${fileName}`);
      const downloadUrl = await getDownloadURL(fileRef);
      return downloadUrl;
    } catch (error) {
      console.error('Error getting download URL:', error);
      throw error;
    }
  }

  // Delete a file
  static async deleteFile(bucketPath: string, fileName: string): Promise<void> {
    try {
      const fileRef = ref(storage, `${bucketPath}/${fileName}`);
      await deleteObject(fileRef);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  // List all files in a folder
  static async listFiles(bucketPath: string) {
    try {
      const dirRef = ref(storage, bucketPath);
      const result = await listAll(dirRef);
      
      const files = result.items.map((item) => ({
        name: item.name,
        fullPath: item.fullPath,
      }));

      return files;
    } catch (error) {
      console.error('Error listing files:', error);
      throw error;
    }
  }

  // Upload multiple files
  static async uploadMultipleFiles(
    bucketPath: string,
    files: File[]
  ): Promise<string[]> {
    try {
      const uploadPromises = files.map((file) =>
        this.uploadFile(bucketPath, file.name, file)
      );
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('Error uploading multiple files:', error);
      throw error;
    }
  }

  // Get file as bytes
  static async getFileBytes(bucketPath: string, fileName: string): Promise<ArrayBuffer> {
    try {
      const fileRef = ref(storage, `${bucketPath}/${fileName}`);
      const bytes = await getBytes(fileRef);
      return bytes;
    } catch (error) {
      console.error('Error getting file bytes:', error);
      throw error;
    }
  }
}

// const { google } = require('googleapis');
// const { Readable } = require('stream');

// function bufferToStream(buffer) {
//   const stream = new Readable();
//   stream.push(buffer);
//   stream.push(null); 
//   return stream;
// }

// class GoogleDriveService {
//   constructor() {
//     this.drive = null;
//     this.folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
//     this.initializeDrive();
//   }

//   async initializeDrive() {
//     try {
//       const auth = new google.auth.GoogleAuth({
//         keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS || './config/google-credentials.json',
//         scopes: ['https://www.googleapis.com/auth/drive.file']
//       });

//       this.drive = google.drive({ version: 'v3', auth });
//       console.log('Google Drive service initialized successfully');
//     } catch (error) {
//       console.error('Failed to initialize Google Drive service:', error);
//       throw error;
//     }
//   }

//   async uploadFile(fileBuffer, fileName, mimeType) {
//     try {
//       if (!this.drive) {
//         await this.initializeDrive();
//       }

//       const fileMetadata = {
//         name: fileName,
//         parents: this.folderId ? [this.folderId] : []
//       };

//       const media = {
//         mimeType: mimeType,
//         body: bufferToStream(fileBuffer)   
//       };

//       const response = await this.drive.files.create({
//         resource: fileMetadata,
//         media: media,
//         fields: 'id,name,webViewLink,webContentLink,size,mimeType'
//       });

//       return {
//         fileId: response.data.id,
//         fileName: response.data.name,
//         webViewLink: response.data.webViewLink,
//         webContentLink: response.data.webContentLink,
//         size: response.data.size,
//         mimeType: response.data.mimeType
//       };
//     } catch (error) {
//       console.error('Error uploading file to Google Drive:', error);
//       throw new Error('Failed to upload file to Google Drive');
//     }
//   }

//   async deleteFile(fileId) {
//     try {
//       if (!this.drive) {
//         await this.initializeDrive();
//       }

//       await this.drive.files.delete({ fileId });
//       return true;
//     } catch (error) {
//       console.error('Error deleting file from Google Drive:', error);
//       throw new Error('Failed to delete file from Google Drive');
//     }
//   }

//   async getFileInfo(fileId) {
//     try {
//       if (!this.drive) {
//         await this.initializeDrive();
//       }

//       const response = await this.drive.files.get({
//         fileId,
//         fields: 'id,name,webViewLink,webContentLink,size,mimeType,createdTime'
//       });

//       return response.data;
//     } catch (error) {
//       console.error('Error getting file info from Google Drive:', error);
//       throw new Error('Failed to get file info from Google Drive');
//     }
//   }

//   async downloadFile(fileId) {
//     try {
//       if (!this.drive) {
//         await this.initializeDrive();
//       }

//       const response = await this.drive.files.get({
//         fileId,
//         alt: 'media'
//       });

//       return response.data;
//     } catch (error) {
//       console.error('Error downloading file from Google Drive:', error);
//       throw new Error('Failed to download file from Google Drive');
//     }
//   }

//   async createPublicLink(fileId) {
//     try {
//       if (!this.drive) {
//         await this.initializeDrive();
//       }

//       await this.drive.permissions.create({
//         fileId,
//         requestBody: { role: 'reader', type: 'anyone' }
//       });

//       const fileInfo = await this.getFileInfo(fileId);
//       return fileInfo.webViewLink;
//     } catch (error) {
//       console.error('Error creating public link:', error);
//       throw new Error('Failed to create public link');
//     }
//   }
// }

// module.exports = new GoogleDriveService();

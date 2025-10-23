const ImageKit = require("imagekit");
const fs = require('fs').promises;
const path = require('path');

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
fs.mkdir(uploadsDir, { recursive: true }).catch(console.error);

async function uploadFile(file, fileName) {
    try {
        // Try ImageKit first if properly configured
        if (process.env.IMAGEKIT_PUBLIC_KEY && 
            process.env.IMAGEKIT_PRIVATE_KEY && 
            process.env.IMAGEKIT_URL_ENDPOINT &&
            process.env.IMAGEKIT_PRIVATE_KEY !== process.env.IMAGEKIT_PUBLIC_KEY) {
            try {
                const result = await imagekit.upload({
                    file: file,
                    fileName: fileName,
                    useUniqueFileName: true
                });

                if (result && result.url) {
                    return result;
                }
                // Fall through to local storage if no valid result
            } catch (imagekitError) {
                console.error('ImageKit upload failed:', imagekitError);
                // Fall through to local storage
            }
        }

        // Fallback to local storage
        console.log('Falling back to local storage');
        const fileExt = path.extname(fileName) || '.mp4';
        const uniqueFileName = `${Date.now()}-${fileName}${fileExt}`;
        const filePath = path.join(uploadsDir, uniqueFileName);
        
        // Convert base64 to buffer if needed
        const fileBuffer = file.includes('base64,') ? 
            Buffer.from(file.split('base64,')[1], 'base64') : 
            Buffer.from(file, 'base64');

        await fs.writeFile(filePath, fileBuffer);
        
        // Return a format similar to ImageKit response
        return {
            url: `http://localhost:5000/uploads/${uniqueFileName}`,
            filePath: filePath,
            name: uniqueFileName
        };
    } catch (error) {
        console.error('Storage Service Error:', error);
        throw new Error(`File upload failed: ${error.message}`);
    }
}

module.exports = {
    uploadFile
}
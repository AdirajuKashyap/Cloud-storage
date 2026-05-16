const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'shnoor-cloud',
        resource_type: (req, file) => {
            if (file.mimetype.startsWith('image/')) return 'image';
            if (file.mimetype.startsWith('video/')) return 'video';
            if (file.mimetype.startsWith('audio/')) return 'video';
            return 'raw';
        },
        public_id: (req, file) => {
            const fileName = file.originalname.split('.').slice(0, -1).join('.');
            return `${Date.now()}-${fileName}`;
        },
        use_filename: true,
        unique_filename: true
    }
});

const upload = multer({ storage: storage });

module.exports = {
    cloudinary,
    upload
};
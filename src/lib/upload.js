
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const upload = (file, onProgress) => {

    return new Promise((resolve, reject) => {

        // Validate environment variables
        if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
            reject(new Error('Cloudinary environment variables are missing'));
            return;
        }

        // Validate file
        if (!file) {
            reject(new Error('Please select an image'));
            return;
        }

        const formData = new FormData();

        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        const xhr = new XMLHttpRequest();

        xhr.open(
            'POST',
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
        );

        // Upload progress
        xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable && onProgress) {
                const progress = Math.round(
                    (event.loaded / event.total) * 100
                );

                onProgress(progress);
            }
        });

        // Upload success or failure
        xhr.onload = () => {
            let response;

            try {
                response = JSON.parse(xhr.responseText);
            } catch {
                reject(new Error('Invalid response from Cloudinary'));
                return;
            }

            if (xhr.status >= 200 && xhr.status < 300) {
                if (response.secure_url) {
                    resolve(response.secure_url);
                } else {
                    reject(new Error('Image URL not received'));
                }
            } else {
                reject(
                    new Error(
                        response.error?.message || 'Image upload failed'
                    )
                );
            }
        };

        // Network error
        xhr.onerror = () => {
            reject(new Error('Network error during image upload'));
        };

        // Upload cancelled
        xhr.onabort = () => {
            reject(new Error('Image upload cancelled'));
        };

        xhr.send(formData);
    });
};
export default upload;
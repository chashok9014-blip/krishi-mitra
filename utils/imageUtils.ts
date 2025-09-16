
export const imageFileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // The result is a data URL like "data:image/png;base64,iVBORw0KGgo..."
            // We need to extract the base64 part.
            const base64 = result.split(',')[1];
            const mimeType = result.split(';')[0].split(':')[1];
            if (base64 && mimeType) {
                resolve({ base64, mimeType });
            } else {
                reject(new Error("Failed to parse data URL."));
            }
        };
        reader.onerror = error => reject(error);
    });
};

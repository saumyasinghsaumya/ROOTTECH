export async function compressCropImage(
  file: File,
  maxWidth = 1024,
  quality = 0.78
): Promise<{dataUrl: string; width: number; height: number; approxKb: number}> {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type.toLowerCase())) {
    throw new Error('Please upload a JPEG, PNG, or WebP photograph.');
  }

  const imageBitmap = await createImageBitmap(file);
  const scale = imageBitmap.width > maxWidth ? maxWidth / imageBitmap.width : 1;
  const targetWidth = Math.max(1, Math.round(imageBitmap.width * scale));
  const targetHeight = Math.max(1, Math.round(imageBitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression canvas is unavailable on this device.');
  }

  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);
  imageBitmap.close();

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64Len = dataUrl.split(',')[1]?.length || 0;
  const approxKb = Math.round((base64Len * 3) / 4 / 1024);

  return {
    dataUrl,
    width: targetWidth,
    height: targetHeight,
    approxKb,
  };
}

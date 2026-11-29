/**
 * Shared image preparation for direct website uploads and Telegram AI drafts.
 * Never detects, covers, or writes over vehicle registration plates.
 * Embeds one large, translucent diagonal cardrive.uz watermark into the image.
 */
export async function prepareCarDriveListingImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * scale));
    let height = Math.max(1, Math.round(bitmap.height * scale));

    for (let attempt = 0; attempt < 6; attempt++) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Rasmni qayta ishlash uchun canvas ochilmadi.");

      context.filter = "brightness(1.035) contrast(1.045)";
      context.drawImage(bitmap, 0, 0, width, height);
      context.filter = "none";

      // A single watermark is rendered into the actual image pixels:
      // centered, 45 degrees, large, and translucent. No corner badge.
      context.save();
      context.translate(width / 2, height / 2);
      context.rotate(-Math.PI / 4);
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = "900 100px Arial, sans-serif";
      const measuredWidth = context.measureText("cardrive.uz").width;
      const targetWidth = Math.hypot(width, height) * 0.78;
      const fontSize = Math.max(22, Math.min(220, Math.round(100 * targetWidth / measuredWidth)));
      context.font = "900 " + fontSize + "px Arial, sans-serif";
      context.lineJoin = "round";
      context.lineWidth = Math.max(1, fontSize * 0.035);
      context.strokeStyle = "rgba(15, 23, 42, 0.10)";
      context.fillStyle = "rgba(255, 255, 255, 0.20)";
      context.strokeText("cardrive.uz", 0, 0);
      context.fillText("cardrive.uz", 0, 0);
      context.restore();

      const quality = Math.max(0.5, 0.84 - attempt * 0.07);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob) throw new Error("Rasmni WebP formatiga o‘tkazib bo‘lmadi.");
      if (blob.size <= 220 * 1024) {
        const name = file.name.replace(/\\.[^.]+$/, "") + ".webp";
        return new File([blob], name, { type: "image/webp", lastModified: Date.now() });
      }
      width = Math.max(1, Math.round(width * 0.86));
      height = Math.max(1, Math.round(height * 0.86));
    }
    throw new Error("Rasm hajmi juda katta. Boshqa rasm tanlang.");
  } finally {
    bitmap.close();
  }
}

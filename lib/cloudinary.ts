// Unsigned client-side upload to Cloudinary (no SDK, no server round-trip).
// Requires an *unsigned* upload preset. Set in .env.local / Vercel:
//   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
//   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset

export const CLOUDINARY_CLOUD =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
export const CLOUDINARY_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "";

export const cloudinaryConfigured = Boolean(
  CLOUDINARY_CLOUD && CLOUDINARY_PRESET
);

export async function uploadToCloudinary(file: File): Promise<string> {
  if (!cloudinaryConfigured) {
    throw new Error("Cloudinary is not configured.");
  }
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", CLOUDINARY_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`,
    { method: "POST", body: form }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }
  return data.secure_url as string;
}

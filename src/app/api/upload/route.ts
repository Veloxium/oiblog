import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "node:stream";
import { getAuthSession } from "@/utils/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const POST = async (request: NextRequest) => {
  const session = await getAuthSession();
  if (!session?.user?.email) {
    return NextResponse.json({ message: "Not authorized" }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    console.error("Cloudinary environment variables are not configured");
    return NextResponse.json(
      { message: "Layanan upload belum dikonfigurasi" },
      { status: 500 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { message: "File gambar tidak ditemukan" },
      { status: 400 }
    );
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json(
      { message: "File harus berupa gambar" },
      { status: 400 }
    );
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { message: "Ukuran gambar maksimal 10 MB" },
      { status: 413 }
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await new Promise<string>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "oiblog", resource_type: "image" },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Cloudinary did not return an image"));
            return;
          }
          resolve(result.secure_url);
        }
      );
      Readable.from(buffer).pipe(uploadStream);
    });

    return NextResponse.json({ url });
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    return NextResponse.json(
      { message: "Upload gambar ke Cloudinary gagal" },
      { status: 502 }
    );
  }
};

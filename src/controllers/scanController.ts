import { Response } from "express";
import { v2 as cloudinary } from "cloudinary";
import { GoogleGenAI } from "@google/genai";
import initDB from "../database";
import { AuthenticatedRequest, TranscriptRow } from "../types/models";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const scanHandwriting = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.file || !req.file.buffer) {
      res.status(400).json({ message: "Foto dokumen wajib diunggah." });
      return;
    }

    if (!req.user) {
      res.status(401).json({ message: "Sesi pengguna tidak valid." });
      return;
    }

    const isEnvReady =
      Boolean(process.env.GEMINI_API_KEY) &&
      Boolean(process.env.CLOUDINARY_CLOUD_NAME);

    const imageBase64 = req.file.buffer.toString("base64");
    const dataUri = `data:${req.file.mimetype};base64,${imageBase64}`;

    let transcriptText = "";
    let imageUrl = "";
    let uploadedToCloud = false;

    if (isEnvReady) {
      const [aiResponse, cloudUpload] = await Promise.all([
        ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
            {
              inlineData: {
                mimeType: req.file.mimetype,
                data: imageBase64,
              },
            },
            "Transkripsikan seluruh tulisan tangan pada gambar ini menjadi teks digital yang rapi, akurat, dan mudah dibaca sesuai struktur aslinya tanpa menambah komentar lain.",
          ],
        }),
        cloudinary.uploader.upload(dataUri, {
          folder: "scan-transkrip",
          resource_type: "image",
        }),
      ]);

      transcriptText = aiResponse.text ?? "";
      imageUrl = cloudUpload.secure_url;
      uploadedToCloud = true;
    } else {
      transcriptText = "Ini contoh hasil transkrip simulasi (dummy).";
      imageUrl = `memory://${req.file.originalname || "scan.jpg"}`;
    }

    const db = await initDB();
    await db.run(
      "INSERT INTO transcripts (user_id, image_url, transcript_text) VALUES (?, ?, ?)",
      [req.user.id, imageUrl, transcriptText],
    );

    res.status(200).json({
      message: uploadedToCloud
        ? "Foto berhasil diunggah & ditranskripsikan"
        : "Simulasi scan berhasil disimpan ke database",
      imageUrl,
      transcript: transcriptText,
    });
  } catch (error) {
    console.error("Scan & Cloudinary error:", error);
    res.status(500).json({
      message: "Gagal memproses foto atau mengunggah ke Cloudinary.",
    });
  }
};

export const getTranscripts = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Sesi pengguna tidak valid." });
      return;
    }

    const db = await initDB();

    const rows =
      req.user.role === "admin"
        ? await db.all<TranscriptRow[]>(
            "SELECT * FROM transcripts ORDER BY id DESC",
          )
        : await db.all<TranscriptRow[]>(
            "SELECT * FROM transcripts WHERE user_id = ? ORDER BY id DESC",
            [req.user.id],
          );

    res.status(200).json({ data: rows });
  } catch (error) {
    console.error("Get transcripts error:", error);
    res.status(500).json({ message: "Gagal mengambil data transkrip." });
  }
};

import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { body, validationResult } from "express-validator";
import {
  activateAccount,
  login,
  getProfile,
} from "../controllers/authController";
import { scanHandwriting, getTranscripts } from "../controllers/scanController";
import { verifyToken } from "../middlewares/authMiddleware";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
});

const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return;
  }
  next();
};

/**
 * @swagger
 * /api/activate:
 *   post:
 *     summary: Aktivasi akun user menggunakan kode token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, token]
 *             properties:
 *               email:
 *                 type: string
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Akun berhasil diaktifkan
 */
router.post(
  "/activate",
  [
    body("email").isEmail().withMessage("Format email tidak valid"),
    body("token").notEmpty().withMessage("Kode aktivasi wajib diisi"),
  ],
  validate,
  activateAccount,
);

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Login Admin atau Staff untuk mendapatkan JWT Token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@inventaris.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login berhasil
 */
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Format email tidak valid"),
    body("password").notEmpty().withMessage("Password wajib diisi"),
  ],
  validate,
  login,
);

/**
 * @swagger
 * /api/me:
 *   get:
 *     summary: Cek profil user dari token aktif
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data user aktif
 */
router.get("/me", verifyToken, getProfile);

/**
 * @swagger
 * /api/scan:
 *   post:
 *     summary: Upload foto tulisan tangan -> Cloudinary -> Transkrip Teks
 *     tags: [Scan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Foto berhasil diunggah & ditranskripsikan
 */
router.post("/scan", verifyToken, upload.single("image"), scanHandwriting);

/**
 * @swagger
 * /api/transcripts:
 *   get:
 *     summary: Ambil riwayat transkrip
 *     tags: [Scan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar riwayat transkrip
 */
router.get("/transcripts", verifyToken, getTranscripts);

export default router;

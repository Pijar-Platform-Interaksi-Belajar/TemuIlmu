import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import pool from "../db/connection.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";
import { generateWrappedKey, encryptNISN } from "../utilities/encrypt.js";

dotenv.config();
const router = express.Router();

const verifyNISNFromAPI = async (nisn) => {
  return /^\d{10}$/.test(nisn);
};

// REGISTER
router.post("/register", async (req, res) => {
  const { nisn, username, name, password } = req.body;

  try {
    if (!nisn || !username || !name || !password) {
      return res.status(400).json({ message: "Semua field wajib diisi" });
    }

    const [existing] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    if (existing.length > 0)
      return res.status(400).json({ message: "Username sudah terdaftar" });

    const validNISN = await verifyNISNFromAPI(nisn);
    if (!validNISN)
      return res.status(400).json({ message: "NISN tidak valid" });

    const { key, iv } = generateWrappedKey();
    const encryptedNISN = encryptNISN(nisn, key, iv);
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (username, name, password, verified) VALUES (?, ?, ?, ?)",
      [username, name, hashedPassword, 1]
    );

    res.status(201).json({
      message: "Akun berhasil didaftarkan dan diverifikasi",
      wrappedKey: {
        key: key.toString("hex"),
        iv: iv.toString("hex"),
      },
      encryptedNISN,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// LOGIN
router.post("/login", loginRateLimiter, async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    if (rows.length === 0)
      return res.status(400).json({ message: "Username atau password salah" });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: "Username atau password salah" });

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login berhasil", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

export default router;

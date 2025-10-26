import rateLimit from "express-rate-limit";

export const loginRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  max: 5,
  message: "Terlalu banyak percobaan login, coba lagi dalam 1 menit.",
});

import crypto from "crypto";

export const generateWrappedKey = () => {
  const key = crypto.randomBytes(32); // 256-bit key
  const iv = crypto.randomBytes(16);
  return { key, iv };
};

export const encryptNISN = (nisn, key, iv) => {
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(nisn, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
};

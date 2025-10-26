import crypto from "crypto";

export const decryptNISN = (encryptedNISN, key, iv) => {
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encryptedNISN, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
};

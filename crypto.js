require("dotenv").config();
const crypto = require("crypto");

const algorithm = "aes-256-cbc";
const key = Buffer.from(process.env.CRYPTO_KEY, "hex");
const iv = Buffer.from(process.env.CRYPTO_IV, "hex");

function encrypt(text) {
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    return Buffer.concat([
        cipher.update(text, "utf8"),
        cipher.final()
    ]).toString("hex");
}

function decrypt(text) {
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    return Buffer.concat([
        decipher.update(Buffer.from(text, "hex")),
        decipher.final()
    ]).toString("utf8");
}

module.exports = { encrypt, decrypt };

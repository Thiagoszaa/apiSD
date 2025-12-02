const jwt = require("jsonwebtoken");
const SECRET = "meusegredo123";

function auth(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token)
        return res.status(401).json({ error: "Token ausente" });

    try {
        jwt.verify(token, SECRET);
        next();
    } catch {
        return res.status(401).json({ error: "Token inválido" });
    }
}

module.exports = auth;

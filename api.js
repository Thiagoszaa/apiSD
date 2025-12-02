const express = require("express");
const bodyParser = require("body-parser");
const xml2js = require("xml2js");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const axios = require("axios");
const {encrypt, decrypt} = require("./crypto");

const app = express();
app.use(bodyParser.json());

const JWT_SECRET = "meu-secret-jwt";


/* ============================================================
    Middleware para validar JWT
============================================================ */
function autenticarJWT(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader)
        return res.status(401).json({erro: "Token não enviado"});

    const token = authHeader.replace("Bearer ", "");

    try {
        jwt.verify(token, JWT_SECRET);
        next();
    } catch (e) {
        return res.status(401).json({erro: "Token inválido"});
    }
}

/* ============================================================
    POST /api/clientes (CADASTRAR)
============================================================ */
app.post("/api/clientes", async (req, res) => {
    const {nome, email, cpf} = req.body;

    if (!nome || !email || !cpf)
        return res.status(400).json({erro: "Campos obrigatórios ausentes"});

    const xmlBuilder = new xml2js.Builder();
    const xml = xmlBuilder.buildObject({
        Cliente: {
            nome: encrypt(nome),
            email: encrypt(email),
            cpf: encrypt(cpf)
        }
    });

    // ==== Envia ao LEGADO ====
    const resposta = await axios.post("http://localhost:4000/legado/cadastrar", xml, {
        headers: {"Content-Type": "application/xml"}
    });

    const dados = await xml2js.parseStringPromise(resposta.data);
    const confirmacao = dados.RespostaCliente.confirmacao[0];

    const token = jwt.sign({id: confirmacao}, JWT_SECRET, {expiresIn: "1h"});

    return res.json({
        mensagem: "Cliente cadastrado com sucesso!",
        confirmacao,
        token
    });
});

app.get("/api/clientes/:id", async (req, res) => {
    try {
        const token = req.headers.authorization?.replace("Bearer ", "");

        if (!token)
            return res.status(401).json({erro: "Token obrigatório"});

        jwt.verify(token, JWT_SECRET);

        const id = req.params.id;

        const xml = `<Consulta><Id>${id}</Id></Consulta>`;

        const resposta = await axios.post(
            "http://localhost:4000/legado/consultar",
            xml,
            {headers: {"Content-Type": "application/xml"}}
        );

        const xmlObj = await xml2js.parseStringPromise(resposta.data);
        const c = xmlObj.ClienteResposta;

        return res.json({
            id: c.Id[0],
            nome: decrypt(c.Nome[0]),
            email: decrypt(c.Email[0]),
            cpf: decrypt(c.Cpf[0])
        });

    } catch (e) {
        console.error(e);
        res.status(500).json({erro: "Falha ao consultar cliente"});
    }
});

app.listen(3000, () => {
    console.log("API rodando na porta 3000");
});



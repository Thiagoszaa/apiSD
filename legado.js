const express = require("express");
const bodyParser = require("body-parser");
const xml2js = require("xml2js");
const { decrypt, encrypt } = require("./crypto");

const app = express();
app.use(bodyParser.text({ type: "application/xml" }));

// Banco de dados em memória
let clientes = {};
let contador = 1;

/* -------------------------- CADASTRAR -------------------------- */
app.post("/legado/cadastrar", async (req, res) => {
    try {
        const dados = await xml2js.parseStringPromise(req.body);

        const nome = dados.Cliente.nome[0];
        const email = dados.Cliente.email[0];
        const cpf = dados.Cliente.cpf[0];

        const id = contador++;

        clientes[id] = {
            id,
            nome,  // já criptografado
            email, // já criptografado
            cpf    // já criptografado
        };

        const xmlBuilder = new xml2js.Builder();
        return res.send(xmlBuilder.buildObject({
            RespostaCliente: {
                confirmacao: id
            }
        }));

    } catch (e) {
        console.error(e);
        res.status(500).send("Erro no legado");
    }
});

/* -------------------------- CONSULTAR -------------------------- */
app.post("/legado/consultar", async (req, res) => {
    try {
        const dados = await xml2js.parseStringPromise(req.body);
        const id = dados.Consulta.Id[0];

        if (!clientes[id]) {
            return res.status(404).send("Cliente não encontrado");
        }

        const xmlBuilder = new xml2js.Builder();
        return res.send(xmlBuilder.buildObject({
            ClienteResposta: {
                Id: clientes[id].id,
                Nome: clientes[id].nome,
                Email: clientes[id].email,
                Cpf: clientes[id].cpf
            }
        }));

    } catch (e) {
        console.error(e);
        res.status(500).send("Erro no legado");
    }
});

app.listen(4000, () => console.log("LEGADO rodando na 4000"));

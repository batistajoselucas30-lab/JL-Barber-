const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);

const app = express();
const PORT = 3000;

// =====================================
// BANCO DE DADOS
// =====================================

const pastaDatabase = path.join(__dirname, "database");

if (!fs.existsSync(pastaDatabase)) {
    fs.mkdirSync(pastaDatabase, { recursive: true });
}

const db = new Database(
    path.join(pastaDatabase, "barbearia.db")
);

// Configurações
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ativar chaves estrangeiras
db.pragma("foreign_keys = ON");

// =====================================
// SESSÕES DOS CLIENTES
// =====================================

app.use(session({
    store: new SQLiteStore({
        db: "barbearia.db",
        dir: pastaDatabase,
        table: "sessions"
    }),
    secret: process.env.SESSION_SECRET || "jl-barber-chave-local",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax"
    }
}));

// =====================================
// ARQUIVOS CSS
// =====================================

app.use("/css", express.static(
    path.join(__dirname, "css")
));

// =====================================
// ARQUIVOS JAVASCRIPT
// =====================================

app.get("/cervico.js", (req, res) => {
    res.sendFile(path.join(__dirname, "cervico.js"));
});

// =====================================
// ROTAS DAS PÁGINAS
// =====================================

// Página inicial
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/inicio.html", (req, res) => {
    res.redirect("/");
});

// Página Sobre
app.get("/sobre", (req, res) => {
    res.sendFile(path.join(__dirname, "sobre.html"));
});

app.get("/sobre.html", (req, res) => {
    res.sendFile(path.join(__dirname, "sobre.html"));
});

// Página Serviços
app.get("/servicos", (req, res) => {
    res.sendFile(path.join(__dirname, "cervico.html"));
});

app.get("/cervico.html", (req, res) => {
    res.sendFile(path.join(__dirname, "cervico.html"));
});

// Página Profissionais
app.get("/profissionais", (req, res) => {
    res.sendFile(path.join(__dirname, "profissionais.html"));
});

// Página Administrativa
app.get("/admin", (req, res) => {
    res.sendFile(path.join(__dirname, "admin.html"));
});

// =====================================
// TABELA DE SERVIÇOS
// =====================================

db.exec(`
    CREATE TABLE IF NOT EXISTS servicos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        descricao TEXT,
        preco REAL NOT NULL
    );
`);

// =====================================
// TABELA DE AGENDAMENTOS
// =====================================

db.exec(`
    CREATE TABLE IF NOT EXISTS agendamentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente TEXT NOT NULL,
        telefone TEXT NOT NULL,
        servico_id INTEGER NOT NULL,
        data TEXT NOT NULL,
        horario TEXT NOT NULL,
        FOREIGN KEY (servico_id) REFERENCES servicos(id)
    );
`);

// =====================================
// API - SERVIÇOS SELECIONADOS
// =====================================

// Recuperar serviços selecionados
app.get("/api/servicos-selecionados", (req, res) => {
    res.json({
        selecionados: req.session.servicosSelecionados || [],
        primeiro: req.session.primeiroServico ?? null
    });
});

// Salvar serviços selecionados
app.put("/api/servicos-selecionados", (req, res) => {

    const { selecionados, primeiro } = req.body;

    // Validar os dados recebidos
    if (
        !Array.isArray(selecionados) ||
        !selecionados.every(indice =>
            typeof indice === "string" &&
            /^\d+$/.test(indice)
        ) ||
        new Set(selecionados).size !== selecionados.length ||
        (primeiro !== null &&
            (typeof primeiro !== "string" ||
             !/^\d+$/.test(primeiro))) ||
        (primeiro !== null &&
            !selecionados.includes(primeiro)) ||
        (primeiro === null &&
            selecionados.length > 0) ||
        (primeiro !== null &&
            selecionados.length === 0)
    ) {
        return res.status(400).json({
            erro: "Dados dos serviços inválidos."
        });
    }

    // Atualizar sessão
    req.session.servicosSelecionados = [...selecionados];
    req.session.primeiroServico = primeiro;

    // Salvar sessão
    req.session.save((erro) => {

        if (erro) {
            console.error("Erro ao salvar sessão:", erro);

            return res.status(500).json({
                erro: "Não foi possível salvar os serviços."
            });
        }

        return res.status(200).json({
            mensagem: "Serviços salvos com sucesso."
        });
    });
});

// =====================================
// TRATAMENTO DE ERROS
// =====================================

app.use((erro, req, res, next) => {
    if (
        erro instanceof SyntaxError &&
        erro.status === 400 &&
        "body" in erro
    ) {
        return res.status(400).json({
            erro: "Os dados enviados são inválidos."
        });
    }

    console.error("Erro no servidor:", erro);

    res.status(500).json({
        erro: "Ocorreu um erro interno no servidor."
    });
});

// =====================================
// INICIAR SERVIDOR
// =====================================

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("Servidor iniciado com sucesso!");
    console.log(`Acesse: http://localhost:${PORT}`);
    console.log("--------------------------------");
});

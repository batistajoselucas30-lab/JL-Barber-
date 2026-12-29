const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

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

// Compatibilidade com o endereço antigo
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
// INICIAR SERVIDOR
// =====================================

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("Servidor iniciado com sucesso!");
    console.log(`Acesse: http://localhost:${PORT}`);
    console.log("--------------------------------");
});

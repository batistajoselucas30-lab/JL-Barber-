
// =====================================
// BANCO DE DADOS - JL BARBEARIA
// =====================================

const NOME_BANCO = "JLBarbeariaDB";
const VERSAO_BANCO = 1;

let conexaoBanco = null;

// =====================================
// ABRIR BANCO DE DADOS
// =====================================

function abrirBanco() {

    return new Promise((resolve, reject) => {

        if (conexaoBanco) {
            resolve(conexaoBanco);
            return;
        }

        const requisicao = indexedDB.open(
            NOME_BANCO,
            VERSAO_BANCO
        );

        requisicao.onupgradeneeded = (evento) => {

            const banco = evento.target.result;

            if (!banco.objectStoreNames.contains("dados")) {
                banco.createObjectStore("dados", {
                    keyPath: "chave"
                });
            }

            if (!banco.objectStoreNames.contains("agendamentos")) {
                banco.createObjectStore("agendamentos", {
                    keyPath: "id",
                    autoIncrement: true
                });
            }

            if (!banco.objectStoreNames.contains("configuracoes")) {
                banco.createObjectStore("configuracoes", {
                    keyPath: "chave"
                });
            }
        };

        requisicao.onsuccess = () => {

            conexaoBanco = requisicao.result;

            conexaoBanco.onversionchange = () => {
                conexaoBanco.close();
                conexaoBanco = null;
            };

            resolve(conexaoBanco);
        };

        requisicao.onerror = () => {
            reject(requisicao.error);
        };
    });
}

// =====================================
// SALVAR DADOS
// =====================================

async function salvarDados(chave, valor) {

    const banco = await abrirBanco();

    return new Promise((resolve, reject) => {

        const transacao = banco.transaction(
            "dados",
            "readwrite"
        );

        transacao.objectStore("dados").put({
            chave,
            valor
        });

        transacao.oncomplete = () => resolve(true);
        transacao.onerror = () => reject(transacao.error);
        transacao.onabort = () => reject(transacao.error);
    });
}

// =====================================
// CONSULTAR DADOS
// =====================================

async function obterDados(chave) {

    const banco = await abrirBanco();

    return new Promise((resolve, reject) => {

        const transacao = banco.transaction(
            "dados",
            "readonly"
        );

        const requisicao = transacao
            .objectStore("dados")
            .get(chave);

        requisicao.onsuccess = () => {
            resolve(
                requisicao.result
                    ? requisicao.result.valor
                    : null
            );
        };

        requisicao.onerror = () => reject(requisicao.error);
    });
}

// =====================================
// SERVIÇOS SELECIONADOS
// =====================================

function salvarServicosSelecionados(servicos) {
    return salvarDados("servicosSelecionados", servicos);
}

function obterServicosSelecionados() {
    return obterDados("servicosSelecionados");
}

// =====================================
// DATA SELECIONADA
// =====================================

function salvarDataSelecionada(data) {
    return salvarDados("dataSelecionada", data);
}

function obterDataSelecionada() {
    return obterDados("dataSelecionada");
}

// =====================================
// PROFISSIONAL SELECIONADO
// =====================================

function salvarProfissionalSelecionado(profissional) {
    return salvarDados("profissionalSelecionado", profissional);
}

function obterProfissionalSelecionado() {
    return obterDados("profissionalSelecionado");
}

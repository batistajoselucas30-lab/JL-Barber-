
const botoesAgendar = document.querySelectorAll(".btn-agendar");
const botoesAdicionais = document.querySelectorAll(".btn-adicional");
const lista = document.querySelector("#lista-servicos");
const botaoContinuar = document.querySelector(".continuar");
const elementoMensagem = document.querySelector("#mensagem-salvamento");

let primeiroServico = null;
let restaurando = false;
let filaSalvamento = Promise.resolve();

const servicosSelecionados = new Map();

// =====================================
// MENSAGENS NA PÁGINA
// =====================================

function mostrarMensagem(tipo, mensagem) {
    if (!elementoMensagem) return;

    const icones = {
        sucesso: "fa-circle-check",
        aviso: "fa-circle-exclamation",
        erro: "fa-circle-xmark"
    };

    elementoMensagem.className = `mensagem ${tipo}`;

    elementoMensagem.innerHTML = `
        <i class="fa-solid ${icones[tipo]}"></i>
        <span>${mensagem}</span>
    `;
}

function limparMensagem() {
    if (!elementoMensagem) return;

    elementoMensagem.textContent = "";
    elementoMensagem.className = "mensagem";
}

// =====================================
// ATUALIZAR BOTÕES
// =====================================

function atualizarBotoes() {
    botoesAdicionais.forEach(botao => {
        botao.disabled = primeiroServico === null;
    });
}

// =====================================
// SALVAR SELEÇÃO NO SERVIDOR
// =====================================

function salvarSelecao() {
    if (restaurando) return Promise.resolve(true);

    const cards = [...document.querySelectorAll(".card")];

    const dados = {
        selecionados: [...servicosSelecionados.keys()].map(card =>
            String(cards.indexOf(card))
        ),

        primeiro: primeiroServico
            ? String(cards.indexOf(primeiroServico))
            : null
    };

    filaSalvamento = filaSalvamento
        .catch(() => false)
        .then(async () => {

            const resposta = await fetch("/api/servicos-selecionados", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dados)
            });

            if (!resposta.ok) {
                let mensagem = "Não foi possível salvar os serviços.";

                try {
                    const erro = await resposta.json();
                    mensagem = erro.erro || mensagem;
                } catch {
                    // Mantém a mensagem padrão.
                }

                throw new Error(mensagem);
            }

            return true;
        });

    return filaSalvamento;
}

// =====================================
// ADICIONAR SERVIÇO
// =====================================

function adicionarServico(card) {
    if (servicosSelecionados.has(card)) return;

    const nome = card.querySelector("h3").textContent.trim();

    const item = document.createElement("div");
    item.classList.add("servico-item");

    const nomeServico = document.createElement("span");
    nomeServico.textContent = nome;

    const lixeira = document.createElement("button");
    lixeira.classList.add("btn-remover");
    lixeira.type = "button";
    lixeira.innerHTML = '<i class="fa-solid fa-trash"></i>';

    item.append(nomeServico, lixeira);
    lista.appendChild(item);

    servicosSelecionados.set(card, item);

    const botaoMais = card.querySelector(".btn-adicional");

    botaoMais.querySelector(".sinal").textContent = "✓";
    botaoMais.disabled = true;

    // Remover serviço
    lixeira.addEventListener("click", async () => {

        item.remove();
        servicosSelecionados.delete(card);

        botaoMais.querySelector(".sinal").textContent = "+";
        botaoMais.disabled = false;

        if (card === primeiroServico) {
            primeiroServico =
                servicosSelecionados.keys().next().value || null;
        }

        atualizarBotoes();

        try {
            await salvarSelecao();
            limparMensagem();

        } catch (erro) {
            console.error("Erro ao remover serviço:", erro);

            mostrarMensagem(
                "erro",
                "Não foi possível atualizar os serviços."
            );
        }
    });

    if (!restaurando) {
        salvarSelecao().catch(erro => {

            console.error("Erro ao salvar serviço:", erro);

            mostrarMensagem(
                "erro",
                "Não foi possível salvar o serviço."
            );
        });
    }
}

// =====================================
// BOTÕES AGENDAR
// =====================================

botoesAgendar.forEach(botao => {

    botao.addEventListener("click", () => {

        if (primeiroServico !== null) return;

        const card = botao.closest(".card");

        primeiroServico = card;

        adicionarServico(card);
        atualizarBotoes();

        limparMensagem();
    });
});

// =====================================
// BOTÕES +
// =====================================

botoesAdicionais.forEach(botao => {

    botao.disabled = true;

    botao.addEventListener("click", () => {

        if (primeiroServico === null) return;

        const card = botao.closest(".card");

        adicionarServico(card);
        limparMensagem();
    });
});

// =====================================
// RECUPERAR SERVIÇOS DO SERVIDOR
// =====================================

async function recuperarSelecao() {

    try {
        const resposta = await fetch("/api/servicos-selecionados");

        if (!resposta.ok) {
            throw new Error("Não foi possível recuperar os serviços.");
        }

        const dados = await resposta.json();

        const cards = [...document.querySelectorAll(".card")];

        restaurando = true;

        const selecionados = Array.isArray(dados.selecionados)
            ? dados.selecionados
            : [];

        const primeiroIndice = dados.primeiro;

        // Recuperar primeiro serviço
        if (
            primeiroIndice !== null &&
            selecionados.includes(primeiroIndice) &&
            cards[Number(primeiroIndice)]
        ) {
            primeiroServico = cards[Number(primeiroIndice)];

            adicionarServico(primeiroServico);
        }

        // Recuperar serviços adicionais
        selecionados.forEach(indice => {

            const card = cards[Number(indice)];

            if (card && card !== primeiroServico) {
                adicionarServico(card);
            }
        });

        restaurando = false;

        atualizarBotoes();

    } catch (erro) {

        restaurando = false;

        atualizarBotoes();

        console.error("Erro ao recuperar serviços:", erro);

        mostrarMensagem(
            "erro",
            "Não foi possível carregar os serviços selecionados."
        );
    }
}

// =====================================
// BOTÃO CONTINUAR
// =====================================

if (botaoContinuar) {

    botaoContinuar.addEventListener("click", async () => {

        if (primeiroServico === null) {

            mostrarMensagem(
                "aviso",
                "Selecione pelo menos um serviço para continuar."
            );

            return;
        }

        botaoContinuar.disabled = true;

        try {

            // Aguardar salvamentos anteriores, mesmo se algum falhou
            await filaSalvamento.catch(() => false);

            // Realizar um novo salvamento com os dados atuais
            const salvo = await salvarSelecao();

            if (!salvo) {
                throw new Error("Falha ao salvar a seleção.");
            }

            // Ir para a página de profissionais
            window.location.href = "/profissionais";

        } catch (erro) {

            console.error("Erro ao continuar:", erro);

            mostrarMensagem(
                "erro",
                erro.message || "Não foi possível salvar os serviços. Tente novamente."
            );

            botaoContinuar.disabled = false;
        }
    });
}

// =====================================
// INICIAR PÁGINA
// =====================================

atualizarBotoes();

recuperarSelecao();

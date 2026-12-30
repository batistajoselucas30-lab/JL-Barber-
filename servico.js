const cards = document.querySelectorAll(".card");
const botoesAgendar = document.querySelectorAll(".btn-agendar");
const botoesAdicionais = document.querySelectorAll(".btn-adicional");

const listaServicos = document.getElementById("lista-servicos");
const mensagemSalvamento = document.getElementById("mensagem-salvamento");
const botaoContinuar = document.querySelector(".continuar");

let primeiroServicoSelecionado = false;

const servicosSelecionados = new Map();

// =====================================
// IDENTIFICAR CADA SERVIÇO
// =====================================

cards.forEach((card, index) => {
    card.querySelector(".btn-adicional").dataset.id = index;
});

// =====================================
// ATUALIZAR BOTÃO + / CHECK
// =====================================

function atualizarBotao(botao, selecionado) {
    const sinal = botao.querySelector(".sinal");

    sinal.textContent = selecionado ? "✓" : "+";

    botao.classList.toggle("selecionado", selecionado);
}

// =====================================
// ATUALIZAR BOTÃO AGENDAR
// =====================================

function atualizarBotaoAgendar(card, agendado) {

    const botaoAgendar = card.querySelector(".btn-agendar");

    if (!botaoAgendar) return;

    botaoAgendar.textContent = agendado ? "Agendado" : "Agendar";

    botaoAgendar.disabled = agendado;

    botaoAgendar.classList.toggle("agendado", agendado);
}

// =====================================
// ATUALIZAR LISTA DE SERVIÇOS
// =====================================

function atualizarLista() {

    listaServicos.innerHTML = "";

    if (servicosSelecionados.size === 0) {
        listaServicos.innerHTML = "<p>Nenhum serviço selecionado.</p>";
        return;
    }

    servicosSelecionados.forEach((servico, id) => {

        const item = document.createElement("div");
        item.classList.add("servico-item");

        const nome = document.createElement("span");
        nome.textContent = servico.nome;

        const lixeira = document.createElement("button");

        lixeira.type = "button";
        lixeira.classList.add("btn-remover");
        lixeira.innerHTML = '<i class="fa-solid fa-trash"></i>';

        lixeira.setAttribute(
            "aria-label",
            `Remover ${servico.nome}`
        );

        lixeira.addEventListener("click", () => {
            removerServico(id);
        });

        item.appendChild(nome);
        item.appendChild(lixeira);

        listaServicos.appendChild(item);
    });
}

// =====================================
// ADICIONAR SERVIÇO
// =====================================

function adicionarServico(card, botao) {

    const id = botao.dataset.id;

    const nome = card.querySelector("h3").textContent;

    const preco = card.querySelector(".informacoes > span").textContent;

    if (servicosSelecionados.has(id)) {
        return;
    }

    servicosSelecionados.set(id, {
        nome: nome,
        preco: preco
    });

    atualizarBotao(botao, true);

    atualizarBotaoAgendar(card, true);

    atualizarLista();
}

// =====================================
// REMOVER SERVIÇO
// =====================================

function removerServico(id) {

    servicosSelecionados.delete(String(id));

    const botao = document.querySelector(
        `.btn-adicional[data-id="${id}"]`
    );

    if (botao) {

        atualizarBotao(botao, false);

        const card = botao.closest(".card");

        atualizarBotaoAgendar(card, false);
    }

    // Se todos os serviços forem removidos,
    // permite iniciar uma nova seleção.

    if (servicosSelecionados.size === 0) {

        primeiroServicoSelecionado = false;

        botoesAgendar.forEach(botaoAgendar => {

            botaoAgendar.disabled = false;
            botaoAgendar.textContent = "Agendar";

            botaoAgendar.classList.remove("agendado");

        });
    }

    atualizarLista();

    mensagemSalvamento.textContent =
        "Serviço removido com sucesso!";
}

// =====================================
// PRIMEIRO SERVIÇO: BOTÃO AGENDAR
// =====================================

botoesAgendar.forEach(botao => {

    botao.addEventListener("click", () => {

        if (primeiroServicoSelecionado) {
            return;
        }

        const card = botao.closest(".card");

        const botaoAdicional = card.querySelector(".btn-adicional");

        primeiroServicoSelecionado = true;

        adicionarServico(card, botaoAdicional);

        // Desabilita os outros botões Agendar.
        botoesAgendar.forEach(outroBotao => {

            if (outroBotao !== botao) {
                outroBotao.disabled = true;
            }

        });

        mensagemSalvamento.textContent =
            "Primeiro serviço selecionado com sucesso!";

    });

});

// =====================================
// SERVIÇOS ADICIONAIS: BOTÃO +
// =====================================

botoesAdicionais.forEach(botao => {

    botao.addEventListener("click", () => {

        // Antes do primeiro agendamento, não faz nada.
        if (!primeiroServicoSelecionado) {
            return;
        }

        const card = botao.closest(".card");

        // Não adiciona serviços repetidos.
        if (servicosSelecionados.has(botao.dataset.id)) {
            return;
        }

        adicionarServico(card, botao);

        mensagemSalvamento.textContent =
            "Serviço adicionado com sucesso!";

    });

});

// =====================================
// BOTÃO CONTINUAR
// =====================================

botaoContinuar.addEventListener("click", () => {

    if (servicosSelecionados.size === 0) {

        mensagemSalvamento.textContent =
            "Selecione pelo menos um serviço para continuar.";

        return;
    }

    const dados = Array.from(
        servicosSelecionados.values()
    );

    sessionStorage.setItem(
        "servicosSelecionados",
        JSON.stringify(dados)
    );

    window.location.href = "profissionais.html";

});

// =====================================
// INICIALIZAÇÃO
// =====================================

atualizarLista();

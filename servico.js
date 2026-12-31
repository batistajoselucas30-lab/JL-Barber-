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

    const botao = card.querySelector(".btn-adicional");

    if (botao) {
        botao.dataset.id = index;
    }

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

    const nome = card.querySelector("h3").textContent.trim();

    const preco = card.querySelector(
        ".informacoes > span"
    ).textContent.trim();

    // Identificar a duração do serviço.
    const paragrafos = Array.from(
        card.querySelectorAll(".informacoes p")
    );

    const paragrafoDuracao = paragrafos.find(paragrafo =>
        /^Duração\s*:/i.test(paragrafo.textContent.trim())
    );

    const resultadoDuracao = paragrafoDuracao
        ? paragrafoDuracao.textContent.match(/(\d+)\s*min/i)
        : null;

    if (!resultadoDuracao) {

        mensagemSalvamento.textContent =
            "Não foi possível identificar a duração do serviço.";

        return;
    }

    const duracao = Number(resultadoDuracao[1]);

    if (servicosSelecionados.has(id)) {
        return;
    }

    servicosSelecionados.set(id, {

        id: id,
        nome: nome,
        preco: preco,
        duracao: duracao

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

        if (!botaoAdicional) return;

        adicionarServico(card, botaoAdicional);

        if (!servicosSelecionados.has(botaoAdicional.dataset.id)) {
            return;
        }

        primeiroServicoSelecionado = true;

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

        if (!primeiroServicoSelecionado) {
            return;
        }

        const card = botao.closest(".card");

        if (servicosSelecionados.has(botao.dataset.id)) {
            return;
        }

        adicionarServico(card, botao);

        if (servicosSelecionados.has(botao.dataset.id)) {

            mensagemSalvamento.textContent =
                "Serviço adicionado com sucesso!";

        }

    });

});

// =====================================
// BOTÃO CONTINUAR - INDEXEDDB
// =====================================

botaoContinuar.addEventListener("click", async () => {

    if (servicosSelecionados.size === 0) {

        mensagemSalvamento.textContent =
            "Selecione pelo menos um serviço para continuar.";

        return;
    }

    botaoContinuar.disabled = true;

    try {

        const dados = Array.from(
            servicosSelecionados.values()
        );

        // Salvar serviços no IndexedDB.
        await salvarServicosSelecionados(dados);

        mensagemSalvamento.textContent =
            "Serviços salvos com sucesso!";

        window.location.href = "datas-e-profissionais.html";

    } catch (erro) {

        console.error(
            "Erro ao salvar serviços:",
            erro
        );

        mensagemSalvamento.textContent =
            "Não foi possível salvar os serviços.";

        botaoContinuar.disabled = false;

    }

});

// =====================================
// INICIALIZAÇÃO
// =====================================

atualizarLista();

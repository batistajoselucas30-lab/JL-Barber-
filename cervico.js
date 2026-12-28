const botoesAgendar = document.querySelectorAll(".btn-agendar");
const botoesAdicionais = document.querySelectorAll(".btn-adicional");
const lista = document.querySelector("#lista-servicos");

let primeiroServico = null;

const servicosSelecionados = new Map();

// Atualiza os botões de adicionar (+)
function atualizarBotoes() {
    botoesAdicionais.forEach(botao => {
        botao.disabled = primeiroServico === null;
    });
}

// Adiciona um serviço à lista
function adicionarServico(card) {

    // Impede adicionar o mesmo card duas vezes
    if (servicosSelecionados.has(card)) return;

    const nome = card.querySelector("h3").textContent.trim();

    // Cria o item
    const item = document.createElement("div");
    item.classList.add("servico-item");

    // Nome do serviço
    const nomeServico = document.createElement("span");
    nomeServico.textContent = nome;

    // Botão de lixeira
    const lixeira = document.createElement("button");
    lixeira.classList.add("btn-remover");
    lixeira.type = "button";
    lixeira.innerHTML = '<i class="fa-solid fa-trash"></i>';

    // Coloca o nome e a lixeira no item
    item.append(nomeServico, lixeira);

    // Coloca o item na lista
    lista.appendChild(item);

    // Guarda o serviço selecionado
    servicosSelecionados.set(card, item);

    // Altera o sinal + para ✓
    const botaoMais = card.querySelector(".btn-adicional");
    botaoMais.querySelector(".sinal").textContent = "✓";
    botaoMais.disabled = true;

    // Remove o serviço ao clicar na lixeira
    lixeira.addEventListener("click", () => {

        item.remove();

        servicosSelecionados.delete(card);

        // Volta o sinal para +
        botaoMais.querySelector(".sinal").textContent = "+";
        botaoMais.disabled = false;

        // Se remover o primeiro serviço,
        // outro serviço selecionado assume seu lugar
        if (card === primeiroServico) {
            primeiroServico = servicosSelecionados.keys().next().value || null;
        }

        atualizarBotoes();
    });
}

// Botões Agendar: escolhem o primeiro serviço
botoesAgendar.forEach(botao => {

    botao.addEventListener("click", () => {

        // Só permite escolher um primeiro serviço
        if (primeiroServico !== null) return;

        const card = botao.closest(".card");

        primeiroServico = card;

        adicionarServico(card);

        atualizarBotoes();
    });

});

// Botões +: adicionam serviços adicionais
botoesAdicionais.forEach(botao => {

    botao.disabled = true;

    botao.addEventListener("click", () => {

        if (primeiroServico === null) return;

        const card = botao.closest(".card");

        adicionarServico(card);

    });

});

// Estado inicial
atualizarBotoes();

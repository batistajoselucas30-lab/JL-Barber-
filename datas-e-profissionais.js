const diasCalendario = document.getElementById("dias-calendario");
const mesAno = document.getElementById("mes-ano");

const botaoMesAnterior = document.getElementById("mes-anterior");
const botaoProximoMes = document.getElementById("proximo-mes");

const textoDataSelecionada = document.getElementById("data-selecionada");
const mensagemProfissionais = document.getElementById("mensagem-profissionais");

const botoesProfissionais = document.querySelectorAll(".btn-selecionar");

const resumoProfissional = document.getElementById("profissional");
const botaoContinuar = document.querySelector(".btn-continuar");

// =====================================
// CONFIGURAÇÕES
// =====================================

const HORA_ABERTURA = 7;
const HORA_FECHAMENTO = 18;

let servicosSelecionados = [];
let dataSelecionada = null;
let profissionalSelecionado = null;

const hoje = new Date();

let mesAtual = hoje.getMonth();
let anoAtual = hoje.getFullYear();

// =====================================
// FORMATAR DATA
// =====================================

function formatarData(data) {

    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;

}

// =====================================
// GERAR DATA NO FORMATO YYYY-MM-DD
// =====================================

function gerarData(ano, mes, dia) {

    return [
        ano,
        String(mes + 1).padStart(2, "0"),
        String(dia).padStart(2, "0")
    ].join("-");

}

// =====================================
// CALCULAR DURAÇÃO DOS SERVIÇOS
// =====================================

function calcularDuracaoTotal() {

    return servicosSelecionados.reduce(
        (total, servico) => total + Number(servico.duracao || 0),
        0
    );

}

// =====================================
// VERIFICAR DISPONIBILIDADE BÁSICA
// =====================================

function verificarDisponibilidade(data) {

    const [ano, mes, dia] = data.split("-").map(Number);

    const dataVerificada = new Date(ano, mes - 1, dia);

    const diaSemana = dataVerificada.getDay();

    const duracao = calcularDuracaoTotal();

    // Domingo fechado.
    if (diaSemana === 0) {
        return false;
    }

    // Impede selecionar datas anteriores a hoje.
    const dataHoje = new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        hoje.getDate()
    );

    if (dataVerificada < dataHoje) {
        return false;
    }

    // Verifica se a duração cabe no expediente.
    const minutosDisponiveis =
        (HORA_FECHAMENTO - HORA_ABERTURA) * 60;

    if (duracao <= 0 || duracao > minutosDisponiveis) {
        return false;
    }

    return true;

}

// =====================================
// GERAR CALENDÁRIO
// =====================================



function gerarCalendario() {

    diasCalendario.innerHTML = "";

    // Identifica o primeiro dia da semana do mês.
    const primeiroDia = new Date(
        anoAtual,
        mesAtual,
        1
    ).getDay();

    // Identifica a quantidade de dias do mês.
    const quantidadeDias = new Date(
        anoAtual,
        mesAtual + 1,
        0
    ).getDate();

    // Nome do mês.
    const nomeMes = new Date(
        anoAtual,
        mesAtual
    ).toLocaleDateString("pt-BR", {
        month: "long"
    });

    mesAno.textContent =
        `${nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)} de ${anoAtual}`;

    // Espaços vazios antes do primeiro dia.
    for (let i = 0; i < primeiroDia; i++) {

        const espaco = document.createElement("div");

        espaco.classList.add("dia-vazio");

        diasCalendario.appendChild(espaco);
    }

    // Criar os dias do mês.
    for (let dia = 1; dia <= quantidadeDias; dia++) {

        const data = gerarData(
            anoAtual,
            mesAtual,
            dia
        );

        const disponivel = verificarDisponibilidade(data);

        const botaoDia = document.createElement("button");

        botaoDia.type = "button";
        botaoDia.textContent = dia;

        botaoDia.classList.add("dia-calendario");

        // Todos os dias começam cinzas.
        botaoDia.classList.add("dia-neutro");

        // Dias indisponíveis não podem ser selecionados.
        if (!disponivel) {

            botaoDia.disabled = true;

        }

        // Destacar a data selecionada.
        if (dataSelecionada === data) {

            botaoDia.classList.remove("dia-neutro");

            botaoDia.classList.add("selecionado");

        }

        // Evento para selecionar a data.
        if (disponivel) {

            botaoDia.addEventListener("click", () => {

                selecionarData(data);

            });

        }

        diasCalendario.appendChild(botaoDia);
    }
}


 // =====================================
 // SELECIONAR DATA
 // =====================================

async function selecionarData(data) {

    if (!verificarDisponibilidade(data)) {
        return;
    }

    // Atualiza a data selecionada.
    dataSelecionada = data;

    // Limpa o profissional da data anterior.
    profissionalSelecionado = null;

    try {

        // Salva a nova data no IndexedDB.
        await salvarDataSelecionada(data);

        await salvarProfissionalSelecionado(null);

        // Atualiza a data exibida.
        textoDataSelecionada.textContent =
            `Data selecionada: ${formatarData(data)}`;

        // Atualiza os profissionais.
        atualizarProfissionais();

        // Atualiza o resumo.
        atualizarResumoProfissional();

        // Atualiza o botão continuar.
        atualizarBotaoContinuar();

        // Desenha novamente o calendário.
        gerarCalendario();

        mensagemProfissionais.textContent =
            "Data selecionada! Agora escolha seu profissional.";

    } catch (erro) {

        console.error("Erro ao selecionar data:", erro);

        mensagemProfissionais.textContent =
            "Não foi possível salvar a data selecionada.";

    }

}

// =====================================
// ATUALIZAR BOTÕES DOS PROFISSIONAIS
// =====================================

function atualizarProfissionais() {

    botoesProfissionais.forEach(botao => {

        botao.disabled = !dataSelecionada;

        botao.textContent = "Selecionar";

        botao.classList.remove("selecionado");

        if (
            profissionalSelecionado &&
            botao.dataset.profissional === profissionalSelecionado
        ) {

            botao.textContent = "Selecionado";

            botao.classList.add("selecionado");

        }

    });

}

// =====================================
// SELECIONAR PROFISSIONAL
// =====================================

botoesProfissionais.forEach(botao => {

    botao.addEventListener("click", async () => {

        if (!dataSelecionada) {

            mensagemProfissionais.textContent =
                "Primeiro, selecione uma data.";

            return;
        }

        const nome = botao.dataset.profissional;

        try {

            await salvarProfissionalSelecionado(nome);

            profissionalSelecionado = nome;

            atualizarProfissionais();

            atualizarResumoProfissional();

            atualizarBotaoContinuar();

            mensagemProfissionais.textContent =
                `${nome} selecionado com sucesso!`;

        } catch (erro) {

            console.error("Erro ao salvar profissional:", erro);

            mensagemProfissionais.textContent =
                "Não foi possível salvar o profissional.";

        }

    });

});

// =====================================
// ATUALIZAR RESUMO
// =====================================

function atualizarResumoProfissional() {

    resumoProfissional.innerHTML = "";

    if (!profissionalSelecionado) {

        resumoProfissional.textContent =
            "Nenhum profissional selecionado.";

        return;
    }

    const nome = document.createElement("p");

    nome.textContent = profissionalSelecionado;

    const data = document.createElement("p");

    data.textContent =
        `Data: ${formatarData(dataSelecionada)}`;

    resumoProfissional.appendChild(nome);

    resumoProfissional.appendChild(data);

}

// =====================================
// ATUALIZAR BOTÃO CONTINUAR
// =====================================

function atualizarBotaoContinuar() {

    botaoContinuar.disabled = !(
        dataSelecionada &&
        profissionalSelecionado
    );

}

// =====================================
// NAVEGAR ENTRE MESES
// =====================================

botaoMesAnterior.addEventListener("click", () => {

    mesAtual--;

    if (mesAtual < 0) {

        mesAtual = 11;

        anoAtual--;

    }

    gerarCalendario();

});

botaoProximoMes.addEventListener("click", () => {

    mesAtual++;

    if (mesAtual > 11) {

        mesAtual = 0;

        anoAtual++;

    }

    gerarCalendario();

});

// =====================================
// BOTÃO CONTINUAR
// =====================================

botaoContinuar.addEventListener("click", async () => {

    if (!dataSelecionada || !profissionalSelecionado) {

        mensagemProfissionais.textContent =
            "Selecione uma data e um profissional.";

        return;
    }

    try {

        // Confirma os dados no IndexedDB.
        await salvarDataSelecionada(dataSelecionada);

        await salvarProfissionalSelecionado(
            profissionalSelecionado
        );

        mensagemProfissionais.textContent =
            "Data e profissional salvos com sucesso!";

        // A próxima etapa será a seleção do horário.

    } catch (erro) {

        console.error("Erro ao confirmar seleção:", erro);

        mensagemProfissionais.textContent =
            "Não foi possível confirmar sua seleção.";

    }

});

// =====================================
// INICIALIZAÇÃO
// =====================================

async function inicializarPagina() {

    try {

        servicosSelecionados =
            await obterServicosSelecionados() || [];

        if (servicosSelecionados.length === 0) {

            mensagemProfissionais.textContent =
                "Nenhum serviço foi selecionado. Volte e escolha seus serviços.";

            textoDataSelecionada.textContent =
                "Selecione primeiro os serviços.";

            gerarCalendario();

            return;

        }

        dataSelecionada = await obterDataSelecionada();

        profissionalSelecionado =
            await obterProfissionalSelecionado();

        // Não manter seleções inválidas.
        if (
            dataSelecionada &&
            !verificarDisponibilidade(dataSelecionada)
        ) {

            dataSelecionada = null;
            profissionalSelecionado = null;

            await salvarDataSelecionada(null);
            await salvarProfissionalSelecionado(null);

        }

        if (dataSelecionada) {

            const [ano, mes] = dataSelecionada
                .split("-")
                .map(Number);

            anoAtual = ano;
            mesAtual = mes - 1;

            textoDataSelecionada.textContent =
                `Data selecionada: ${formatarData(dataSelecionada)}`;

        }

        atualizarProfissionais();

        atualizarResumoProfissional();

        atualizarBotaoContinuar();

        gerarCalendario();

        if (dataSelecionada) {

            mensagemProfissionais.textContent =
                "Escolha e confirme seu profissional.";

        }

    } catch (erro) {

        console.error("Erro ao inicializar página:", erro);

        mensagemProfissionais.textContent =
            "Erro ao carregar os dados. Verifique o banco de dados.";

    }

}

inicializarPagina();

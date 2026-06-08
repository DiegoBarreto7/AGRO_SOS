// ----- Sistema de armazenamento e controle de lucro (localStorage) -----
let historico = [];     // array de objetos { produto, receita, custo, lucro, data }

// Carregar dados salvos
function carregarHistorico() {
    const salvo = localStorage.getItem('agrosos_historico');
    if(salvo) {
        try{
            historico = JSON.parse(salvo);
        } catch(e){ historico = []; }
    } else {
        // dados de exemplo amigáveis para demonstração
        historico = [
            { produto: "Feijão", receita: 1850.00, custo: 720.50, lucro: 1129.50, data: "10/05/2025" },
            { produto: "Milho verde", receita: 2340.00, custo: 980.00, lucro: 1360.00, data: "28/04/2025" }
        ];
        salvarHistorico();
    }
    renderizarHistorico();
}

function salvarHistorico() {
    localStorage.setItem('agrosos_historico', JSON.stringify(historico));
}

// formata moeda
function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// renderizar a lista de histórico
function renderizarHistorico() {
    const container = document.getElementById('listaHistorico');
    if(!container) return;

    if(historico.length === 0) {
        container.innerHTML = `<div style="text-align:center; color:#607d8b;">Nenhum registro ainda.<br>Adicione sua primeira produção!</div>`;
        return;
    }

    let html = '';
    for(let i = 0; i < historico.length; i++) {
        const reg = historico[i];
        html += `
            <div class="historico-item">
                <div><strong>${escapeHtml(reg.produto)}</strong><br>
                <small>${reg.data || ''}</small><br>
                <span style="font-size:0.75rem;">💰 R$ ${reg.receita.toFixed(2)} | 🧾 R$ ${reg.custo.toFixed(2)}</span>
                </div>
                <div style="text-align:right;">
                    <span style="font-weight:bold; color:#0a5c7e;">📈 Lucro: ${formatarMoeda(reg.lucro)}</span><br>
                    <button class="btn-limpar" data-index="${i}" title="Remover item">✖️ remover</button>
                </div>
            </div>
        `;
    }
    container.innerHTML = html;

    // adicionar eventos de remoção individual
    document.querySelectorAll('.btn-limpar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(btn.getAttribute('data-index'));
            if(!isNaN(idx)) {
                historico.splice(idx, 1);
                salvarHistorico();
                renderizarHistorico();
                // exibir mensagem de atualização
                const msgDiv = document.getElementById('statusMsg');
                if(msgDiv) msgDiv.innerText = '✅ Registro removido com sucesso.';
                setTimeout(() => { if(msgDiv) msgDiv.innerText = ''; }, 2000);
            }
            e.stopPropagation();
        });
    });
}

// escape simples para evitar xss
function escapeHtml(str) {
    if(!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if(m === '&') return '&amp;';
        if(m === '<') return '&lt;';
        if(m === '>') return '&gt;';
        return m;
    });
}

// adicionar nova safra
function adicionarSafra(produto, receita, custo) {
    const prod = produto.trim();
    if(prod === "") {
        alert("Por favor, informe o nome da cultura/produto.");
        return false;
    }
    if(isNaN(receita) || receita < 0 || isNaN(custo) || custo < 0) {
        alert("Receita e custo devem ser números válidos (maiores ou iguais a zero).");
        return false;
    }
    const lucro = receita - custo;
    const hoje = new Date();
    const dataStr = `${hoje.getDate().toString().padStart(2,'0')}/${(hoje.getMonth()+1).toString().padStart(2,'0')}/${hoje.getFullYear()}`;
    historico.unshift({  // adiciona no início para aparecer primeiro
        produto: prod,
        receita: receita,
        custo: custo,
        lucro: lucro,
        data: dataStr
    });
    salvarHistorico();
    renderizarHistorico();
    return lucro;
}

// Calcular e adicionar ação do botão principal
const btnCalcular = document.getElementById('calcularLucroBtn');
const inputProduto = document.getElementById('produto');
const inputReceita = document.getElementById('receita');
const inputCusto = document.getElementById('custo');
const lucroExibidoSpan = document.getElementById('lucroExibido');
const statusMsgSpan = document.getElementById('statusMsg');

function calcularELimparCampos() {
    const produto = inputProduto.value;
    const receita = parseFloat(inputReceita.value);
    const custo = parseFloat(inputCusto.value);

    if(!produto.trim()) {
        alert("Informe o nome do produto, por favor.");
        return;
    }
    if(isNaN(receita)) {
        alert("Digite um valor de receita válido.");
        return;
    }
    if(isNaN(custo)) {
        alert("Digite um valor de custo válido.");
        return;
    }

    const lucro = receita - custo;
    lucroExibidoSpan.innerText = formatarMoeda(lucro);
    if(lucro >= 0) {
        statusMsgSpan.innerText = "✅ Lucro positivo! Excelente gestão!";
        statusMsgSpan.style.color = "#1f8a4c";
    } else {
        statusMsgSpan.innerText = "⚠️ Prejuízo detectado. Reveja seus custos!";
        statusMsgSpan.style.color = "#b33";
    }

    // Adicionar ao histórico
    adicionarSafra(produto, receita, custo);

    // limpar campos após adição (mas mantém pequeno feedback)
    inputProduto.value = '';
    inputReceita.value = '';
    inputCusto.value = '';

    setTimeout(() => {
        statusMsgSpan.innerText = "✔️ Safra registrada no histórico!";
        setTimeout(() => {
            if(statusMsgSpan.innerText === "✔️ Safra registrada no histórico!") 
                statusMsgSpan.innerText = "";
        }, 1800);
    }, 600);
}

btnCalcular.addEventListener('click', calcularELimparCampos);

// limpar formulário (sem apagar histórico)
document.getElementById('limparFormBtn').addEventListener('click', () => {
    inputProduto.value = '';
    inputReceita.value = '';
    inputCusto.value = '';
    lucroExibidoSpan.innerText = 'R$ 0,00';
    statusMsgSpan.innerText = '';
});

// limpar todo o histórico
document.getElementById('limparHistoricoBtn').addEventListener('click', () => {
    if(confirm("⚠️ ATENÇÃO: Isso apagará TODO o histórico de safras. Deseja continuar?")) {
        historico = [];
        salvarHistorico();
        renderizarHistorico();
        statusMsgSpan.innerText = "🗑️ Histórico completamente removido.";
        setTimeout(() => { if(statusMsgSpan) statusMsgSpan.innerText = ''; }, 2000);
    }
});

// ----- SISTEMA DE DICAS COM POPUP E ATUALIZAÇÃO -----
// Lista de dicas para plantação / agricultura familiar
const bancoDicas = [
    "🌱 Rotação de culturas: plante milho e depois feijão para recuperar o solo naturalmente.",
    "💧 Captação de água da chuva reduz custos e garante irrigação em períodos secos.",
    "🐞 Controle biológico: joaninhas combatem pulgões sem veneno, economize e seja sustentável.",
    "🌿 Adubação verde: utilize crotalária para fixar nitrogênio e melhorar o solo.",
    "📅 Plante conforme o calendário lunar: influencia na germinação e no vigor das plantas.",
    "🧺 Cooperativas locais aumentam poder de venda e diminuem custos com insumos.",
    "🌽 Armazenamento adequado evita perda de grãos e mantém qualidade do produto.",
    "🔄 Consorciação de culturas (ex: alface com cenoura) maximiza o uso da terra.",
    "📱 Use apps de previsão do tempo para evitar perdas com geadas ou secas extremas.",
    "🧪 Teste o pH do solo periodicamente; a calagem pode aumentar a produtividade.",
    "🐝 Atraia polinizadores naturais (abelhas nativas) plantando flores nas bordas da lavoura.",
    "📊 Controle cada centavo com o AgroSOS! Anote todas as despesas e compare safras."
];

let indiceDicaAtual = 0;

// atualiza a dica exibida no card lateral
function atualizarDicaCard() {
    indiceDicaAtual = (indiceDicaAtual + 1) % bancoDicas.length;
    const novaDica = bancoDicas[indiceDicaAtual];
    const elementoDica = document.getElementById('dicaDinamica');
    if(elementoDica) elementoDica.innerText = novaDica;
    return novaDica;
}

// Exibir popup com dica atual
function mostrarPopupDica() {
    const dicaAtualCard = document.getElementById('dicaDinamica')?.innerText || bancoDicas[0];
    const modalTexto = document.getElementById('modalTextoDica');
    if(modalTexto) {
        modalTexto.innerText = dicaAtualCard;
    }
    const modal = document.getElementById('modalDicas');
    modal.style.display = 'flex';
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById('modalDicas');
    modal.style.display = 'none';
}

// Botão "Atualizar dica"
function handlerAtualizarDica() {
    atualizarDicaCard();
    const statusMsg = document.getElementById('statusMsg');
    if(statusMsg) {
        statusMsg.innerText = '💡 Dica atualizada!';
        setTimeout(() => {
            if(statusMsg.innerText === '💡 Dica atualizada!') statusMsg.innerText = '';
        }, 1500);
    }
}

// inicializar dica aleatória ao carregar
function inicializarDicas() {
    const randomIndex = Math.floor(Math.random() * bancoDicas.length);
    indiceDicaAtual = randomIndex;
    const dicaInicial = bancoDicas[indiceDicaAtual];
    const dicaDiv = document.getElementById('dicaDinamica');
    if(dicaDiv) dicaDiv.innerText = dicaInicial;
}

// Abrir popup via botão "DICA RÁPIDA" no cabeçalho
document.getElementById('abrirPopupDicas').addEventListener('click', mostrarPopupDica);
// Botão fechar modal
document.getElementById('fecharModalBtn').addEventListener('click', fecharModal);
// clicar fora do modal também fecha
window.addEventListener('click', (event) => {
    const modal = document.getElementById('modalDicas');
    if(event.target === modal) {
        fecharModal();
    }
});
// botão atualizar dica no card
const btnAtualizarDica = document.getElementById('atualizarDicaBtn');
if(btnAtualizarDica) btnAtualizarDica.addEventListener('click', handlerAtualizarDica);

// Executar inicialização
carregarHistorico();
inicializarDicas();

// Adicionar Enter nos campos para facilitar
const camposEnter = [inputProduto, inputReceita, inputCusto];
camposEnter.forEach(campo => {
    campo.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') {
            e.preventDefault();
            calcularELimparCampos();
        }
    });
});
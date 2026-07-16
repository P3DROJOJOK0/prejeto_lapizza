// --- CONFIGURAÇÃO ---
const NUMERO_WHATSAPP = "5500999999999"; // Coloque o número da sua pizzaria aqui!

// --- MENU HAMBÚRGUER ---
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');

menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});


// --- SLIDER COM TRANSIÇÃO E CONTROLE ---
const slides = document.querySelectorAll('.slide');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const sliderContainer = document.querySelector('.slider-container');

let currentIndex = 0;
let slideInterval;

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    
    if (index >= slides.length) {
        currentIndex = 0;
    } else if (index < 0) {
        currentIndex = slides.length - 1;
    } else {
        currentIndex = index;
    }
    
    slides[currentIndex].classList.add('active');
}

function nextSlide() {
    showSlide(currentIndex + 1);
}

function prevSlide() {
    showSlide(currentIndex - 1);
}

function startTimer() {
    slideInterval = setInterval(nextSlide, 3000);
}

function stopTimer() {
    clearInterval(slideInterval);
}

startTimer();

nextBtn.addEventListener('click', nextSlide);
prevBtn.addEventListener('click', prevSlide);

sliderContainer.addEventListener('mouseenter', stopTimer);
sliderContainer.addEventListener('mouseleave', startTimer);


// --- BOTÃO MODO CLARO / ESCURO (TEMA) ---
const btnTema = document.getElementById('toggle-tema');
const textoTema = document.getElementById('texto-tema');
const iconeTema = btnTema.querySelector('i');

function atualizarBotao(estaEscuro) {
    if (estaEscuro) {
        textoTema.textContent = "Modo Claro";
        iconeTema.className = "fas fa-sun";
    } else {
        textoTema.textContent = "Modo Escuro";
        iconeTema.className = "fas fa-moon";
    }
}

if (localStorage.getItem('temaEscuro') === 'ativo') {
    document.body.classList.add('modo-escuro');
    atualizarBotao(true);
}

btnTema.addEventListener('click', () => {
    document.body.classList.toggle('modo-escuro');
    const estaEscuroAtivo = document.body.classList.contains('modo-escuro');
    atualizarBotao(estaEscuroAtivo);
    
    if (estaEscuroAtivo) {
        localStorage.setItem('temaEscuro', 'ativo');
    } else {
        localStorage.setItem('temaEscuro', 'inativo');
    }
});


// --- SISTEMA DE CARRINHO DE COMPRAS ---
let carrinho = [];

const btnAbrirCarrinho = document.getElementById('abrir-carrinho');
const btnFecharCarrinho = document.getElementById('fechar-carrinho');
const carrinhoLateral = document.getElementById('carrinho-lateral');
const itensCarrinhoContainer = document.getElementById('itens-carrinho');
const totalCarrinhoSpan = document.getElementById('total-carrinho');
const contadorCarrinhoSpan = document.getElementById('contador-carrinho');
const btnEnviarWhatsapp = document.getElementById('enviar-whatsapp');

// Abrir e fechar carrinho
btnAbrirCarrinho.addEventListener('click', () => {
    carrinhoLateral.classList.add('aberto');
});

btnFecharCarrinho.addEventListener('click', () => {
    carrinhoLateral.classList.remove('aberto');
});

// Adicionar pizza padrão ao carrinho
function adicionarAoCarrinho(sabor, preco, personalizacao = "") {
    // Se for padrão, verifica se já existe uma igual para somar a quantidade
    if (personalizacao === "") {
        const itemExistente = carrinho.find(item => item.sabor === sabor && item.personalizacao === "");
        if (itemExistente) {
            itemExistente.quantidade += 1;
            atualizarCarrinho();
            abrirAutomaticamenteCarrinho();
            return;
        }
    }

    // Se tiver personalização ou for item único, adiciona novo na lista
    carrinho.push({
        sabor: sabor,
        preco: preco,
        quantidade: 1,
        personalizacao: personalizacao
    });

    atualizarCarrinho();
    abrirAutomaticamenteCarrinho();
}

// Personalizar e adicionar ao carrinho
function personalizarPizza(sabor, preco) {
    const customizacao = prompt(`Como você quer personalizar sua pizza de ${sabor}?\n(Ex: Sem cebola, borda de cheddar...)`);
    
    if (customizacao !== null && customizacao.trim() !== "") {
        adicionarAoCarrinho(sabor, preco, customizacao);
    }
}

// Remover item do carrinho
function removerDoCarrinho(index) {
    carrinho.splice(index, 1);
    atualizarCarrinho();
}

// Função para abrir o carrinho após adicionar algo
function abrirAutomaticamenteCarrinho() {
    carrinhoLateral.classList.add('aberto');
}

// Atualizar o visual do carrinho
function atualizarCarrinho() {
    itensCarrinhoContainer.innerHTML = "";
    let total = 0;
    let totalItens = 0;

    if (carrinho.length === 0) {
        itensCarrinhoContainer.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio.</p>';
    } else {
        carrinho.forEach((item, index) => {
            const subtotal = item.preco * item.quantidade;
            total += subtotal;
            totalItens += item.quantidade;

            const itemDiv = document.createElement('div');
            itemDiv.className = 'item-no-carrinho';
            itemDiv.innerHTML = `
                <div class="item-info">
                    <h4>${item.quantidade}x ${item.sabor}</h4>
                    <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span>
                    ${item.personalizacao ? `<span class="item-personalizacao">Obs: ${item.personalizacao}</span>` : ""}
                </div>
                <button class="remover-item-btn" onclick="removerDoCarrinho(${index})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            itensCarrinhoContainer.appendChild(itemDiv);
        });
    }

    // Atualiza contadores e totais
    totalCarrinhoSpan.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    contadorCarrinhoSpan.textContent = totalItens;
}

// Finalizar pedido e construir mensagem do WhatsApp
btnEnviarWhatsapp.addEventListener('click', () => {
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    let mensagem = "🍕 *NOVO PEDIDO - LA PIZZA* 🍕\n\n";
    let total = 0;

    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        mensagem += `*${item.quantidade}x ${item.sabor}* - R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
        if (item.personalizacao) {
            mensagem += `  └ _Obs: ${item.personalizacao}_\n`;
        }
        mensagem += `\n`;
    });

    mensagem += `-----------------------------\n`;
    mensagem += `💰 *Total do Pedido:* R$ ${total.toFixed(2).replace('.', ',')}\n\n`;
    mensagem += `Por favor, confirme meu pedido!`;

    const linkWhatsapp = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
    window.open(linkWhatsapp, '_blank');
});
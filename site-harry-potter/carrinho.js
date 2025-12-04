// ===== GERENCIAMENTO DO CARRINHO =====

// Inicializar carrinho ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
    carregarCarrinho();
    atualizarContadorCarrinho();
    
    // Adicionar evento ao link do carrinho
    const carrinhoLink = document.getElementById('carrinhoLink');
    if (carrinhoLink) {
        carrinhoLink.addEventListener('click', function(e) {
            e.preventDefault();
            abrirCarrinho();
        });
    }
});

// Estrutura do carrinho armazenada no localStorage
function obterCarrinho() {
    const carrinho = localStorage.getItem('carrinho');
    return carrinho ? JSON.parse(carrinho) : [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

// Adicionar produto ao carrinho
function adicionarAoCarrinho(id, nome, preco) {
    let carrinho = obterCarrinho();
    
    // Verificar se o produto já existe no carrinho
    const produtoExistente = carrinho.find(item => item.id === id);
    
    if (produtoExistente) {
        // Se já existe, aumentar a quantidade
        produtoExistente.quantidade += 1;
    } else {
        // Se não existe, adicionar novo produto
        carrinho.push({
            id: id,
            nome: nome,
            preco: preco,
            quantidade: 1
        });
    }
    
    salvarCarrinho(carrinho);
    atualizarContadorCarrinho();
    
    // Mostrar mensagem de confirmação
    mostrarNotificacao(`${nome} adicionado ao carrinho!`);
}

// Remover produto do carrinho
function removerDoCarrinho(id) {
    let carrinho = obterCarrinho();
    carrinho = carrinho.filter(item => item.id !== id);
    salvarCarrinho(carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

// Atualizar quantidade do produto
function atualizarQuantidade(id, novaQuantidade) {
    if (novaQuantidade < 1) {
        removerDoCarrinho(id);
        return;
    }
    
    let carrinho = obterCarrinho();
    const produto = carrinho.find(item => item.id === id);
    
    if (produto) {
        produto.quantidade = novaQuantidade;
        salvarCarrinho(carrinho);
        atualizarContadorCarrinho();
        renderizarCarrinho();
    }
}

// Atualizar contador de itens na navbar
function atualizarContadorCarrinho() {
    const carrinho = obterCarrinho();
    const total = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
    
    // Verificar se o elemento existe antes de tentar atualizar
    const contadorElement = document.getElementById('contador-carrinho');
    if (contadorElement) {
        contadorElement.textContent = total;
    }
}

// Carregar carrinho (função auxiliar)
function carregarCarrinho() {
    const carrinho = obterCarrinho();
    if (carrinho.length > 0) {
        renderizarCarrinho();
    }
}

// Renderizar itens do carrinho
function renderizarCarrinho() {
    const carrinho = obterCarrinho();
    const carrinhoLista = document.getElementById('carrinho-lista');
    const carrinhoVazio = document.getElementById('carrinho-vazio');
    const carrinhoItens = document.getElementById('carrinho-itens');
    const modalFooter = document.getElementById('modal-footer');
    
    // Verificar se os elementos existem
    if (!carrinhoLista || !carrinhoVazio || !carrinhoItens || !modalFooter) {
        console.warn('Elementos do carrinho não encontrados no DOM');
        return;
    }
    
    carrinhoLista.innerHTML = '';
    
    if (carrinho.length === 0) {
        carrinhoVazio.style.display = 'block';
        carrinhoItens.style.display = 'none';
        modalFooter.style.display = 'none';
        return;
    }
    
    carrinhoVazio.style.display = 'none';
    carrinhoItens.style.display = 'block';
    modalFooter.style.display = 'block';
    
    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        const linha = document.createElement('tr');
        
        linha.innerHTML = `
            <td class="produto-nome">${item.nome}</td>
            <td class="produto-preco">R$ ${item.preco.toFixed(2).replace('.', ',')}</td>
            <td class="produto-quantidade">
                <div class="quantidade-controle">
                    <button class="btn-menos" onclick="atualizarQuantidade(${item.id}, ${item.quantidade - 1})">-</button>
                    <input type="number" value="${item.quantidade}" min="1" onchange="atualizarQuantidade(${item.id}, parseInt(this.value))">
                    <button class="btn-mais" onclick="atualizarQuantidade(${item.id}, ${item.quantidade + 1})">+</button>
                </div>
            </td>
            <td class="produto-subtotal">R$ ${subtotal.toFixed(2).replace('.', ',')}</td>
            <td class="produto-acao">
                <button class="btn-remover" onclick="removerDoCarrinho(${item.id})">Remover</button>
            </td>
        `;
        
        carrinhoLista.appendChild(linha);
    });
    
    atualizarTotais();
}

// Atualizar totais do carrinho
function atualizarTotais() {
    const carrinho = obterCarrinho();
    
    const subtotal = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
    const frete = subtotal > 200 ? 0 : subtotal > 100 ? 15 : subtotal > 50 ? 25 : 35;
    const total = subtotal + frete;
    
    // Verificar se os elementos existem antes de tentar atualizar
    const subtotalElement = document.getElementById('subtotal');
    const freteElement = document.getElementById('frete');
    const totalElement = document.getElementById('total');
    
    if (subtotalElement) {
        subtotalElement.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    }
    
    if (freteElement) {
        freteElement.textContent = frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2).replace('.', ',')}`;
    }
    
    if (totalElement) {
        totalElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }
}

// Abrir modal do carrinho
function abrirCarrinho() {
    const modal = document.getElementById('modal-carrinho');
    if (modal) {
        modal.style.display = 'flex';
        renderizarCarrinho();
    }
}

// Fechar modal do carrinho
function fecharCarrinho() {
    const modal = document.getElementById('modal-carrinho');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Fechar modal ao clicar fora dele
window.addEventListener('click', function(event) {
    const modal = document.getElementById('modal-carrinho');
    if (modal && event.target === modal) {
        fecharCarrinho();
    }
});

// Mostrar notificação de confirmação
function mostrarNotificacao(mensagem) {
    // Remover notificação anterior se existir
    const notificacaoAnterior = document.querySelector('.notificacao');
    if (notificacaoAnterior) {
        notificacaoAnterior.remove();
    }
    
    const notificacao = document.createElement('div');
    notificacao.className = 'notificacao';
    notificacao.textContent = mensagem;
    document.body.appendChild(notificacao);
    
    // Animar entrada
    setTimeout(() => {
        notificacao.classList.add('show');
    }, 10);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notificacao.classList.remove('show');
        setTimeout(() => {
            notificacao.remove();
        }, 300);
    }, 3000);
}

// Limpar carrinho (função auxiliar para testes)
function limparCarrinho() {
    localStorage.removeItem('carrinho');
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

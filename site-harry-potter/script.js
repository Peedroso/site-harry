/* ========== Dados de produtos ========== */
/* Cada produto tem id único (string), título, descrição, preço em centavos, imagem e casa */
const PRODUCTS = [
 {
   id: "varinha-harry",
   title: "Varinha do Harry",
   description: "Réplicas detalhadas da varinha de Harry Potter. Apropriada para colecionadores.",
   price: 12990,
   img: "https://i.imgur.com/GTGUf7k.jpeg",
   house: ""
 },
 {
   id: "cachecol-grifinoria",
   title: "Cachecol Grifinória",
   description: "Cachecol oficial inspirado em Grifinória. Quentinho e estiloso.",
   price: 8990,
   img: "https://i.imgur.com/mLFrxX7.jpeg",
   house: "Grifinória"
 },
 {
   id: "caderno-hogwarts",
   title: "Caderno Hogwarts",
   description: "Caderno A5 com brasão de Hogwarts, 80 páginas.",
   price: 3990,
   img: "https://i.imgur.com/7bCjFGo.jpeg",
   house: ""
 },
 {
   id: "camiseta-sonserina",
   title: "Camiseta Sonserina",
   description: "Camiseta com estampa da Sonserina. Algodão confortável.",
   price: 5990,
   img: "https://i.imgur.com/Koh2cAV.jpeg",
   house: "Sonserina"
 },
 {
   id: "broche-corvinal",
   title: "Broche Corvinal",
   description: "Broche esmaltado com o brasão da Corvinal.",
   price: 2590,
   img: "https://i.imgur.com/5Q0VXHa.png",
   house: "Corvinal"
 },
 {
   id: "caneca-hogwarts",
   title: "Caneca Hogwarts",
   description: "Caneca cerâmica com mapa do castelo e brasão.",
   price: 4590,
   img: "https://i.imgur.com/eNE6fXY.jpeg",
   house: ""
 },
 {
   id: "varinha-snape",
   title: "Varinha Escura (Edição)",
   description: "Edição limitada — varinha estilizada, linda para coleção.",
   price: 18990,
   img: "https://i.imgur.com/uP5PBHw.jpeg",
   house: ""
 },
 {
   id: "poster-hogwarts",
   title: "Poster Hogwarts",
   description: "Poster tamanho A2 com arte do castelo.",
   price: 2890,
   img: "https://i.imgur.com/SqgGXz1.jpeg",
   house: ""
 }
];
/* ========== Utilitários ========== */
function formatPrice(cents){
 return "R$ " + (cents/100).toFixed(2).replace(".", ",");
}
/* ========== Carrinho (localStorage) ========== */
const CART_KEY = "mb_cart_v1";
function loadCart(){
 try {
   const raw = localStorage.getItem(CART_KEY);
   return raw ? JSON.parse(raw) : [];
 } catch(e){
   console.error("Erro carregando carrinho", e);
   return [];
 }
}
function saveCart(cart){
 localStorage.setItem(CART_KEY, JSON.stringify(cart));
 updateCartBadge();
}
function addToCart(productId, qty = 1){
 const cart = loadCart();
 const existing = cart.find(i => i.id === productId);
 if(existing){
   existing.qty += qty;
 } else {
   cart.push({ id: productId, qty });
 }
 saveCart(cart);
 if(typeof window !== "undefined") alert("Produto adicionado ao carrinho! 🪄");
}
function removeFromCart(productId){
 let cart = loadCart();
 cart = cart.filter(i => i.id !== productId);
 saveCart(cart);
}
function updateQty(productId, qty){
 const cart = loadCart();
 const item = cart.find(i => i.id === productId);
 if(item){
   item.qty = qty;
   if(item.qty <= 0) removeFromCart(productId);
   else saveCart(cart);
 }
}
function clearCart(){
 localStorage.removeItem(CART_KEY);
 updateCartBadge();
}
/* ========== Atualiza badge do carrinho ========== */
function updateCartBadge(){
 const cart = loadCart();
 const count = cart.reduce((s, i) => s + i.qty, 0);
 document.querySelectorAll("#cart-count-badge").forEach(el => el.textContent = count);
}
/* ========== Render Loja ========== */
function renderProdutosGrid({ containerSelector = "#produtos-grid", products = PRODUCTS }){
 const container = document.querySelector(containerSelector);
 if(!container) return;
 container.innerHTML = "";
 products.forEach(p => {
   const div = document.createElement("div");
   div.className = "produto";
   div.innerHTML = `
<img src="${p.img}" alt="${escapeHtml(p.title)}" />
<h3>${escapeHtml(p.title)}</h3>
<p class="preco">${formatPrice(p.price)}</p>
<div class="produto-actions">
<button class="btn-comprar" data-id="${p.id}">Adicionar</button>
<a class="btn-secondary" href="produto.html?id=${encodeURIComponent(p.id)}">Ver</a>
</div>
   `;
   container.appendChild(div);
 });
 // liga eventos
 container.querySelectorAll(".btn-comprar").forEach(btn => {
   btn.addEventListener("click", e => {
     const id = btn.dataset.id;
     addToCart(id, 1);
   });
 });
}
/* ========== Escape simples para evitar injection em títulos/descrições ========== */
function escapeHtml(str){
 return String(str).replace(/[&<>"']/g, function (m) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]; });
}
/* ========== Página de produto (detalhe) ========== */
function renderProductDetail(){
 const el = document.getElementById("product-detail");
 if(!el) return;
 const params = new URLSearchParams(location.search);
 const id = params.get("id");
 const product = PRODUCTS.find(p => p.id === id);
 if(!product){
   el.innerHTML = "<p>Produto não encontrado. Volte para a <a href='loja.html'>loja</a>.</p>";
   return;
 }
 el.innerHTML = `
<div class="product-media">
<img src="${product.img}" alt="${escapeHtml(product.title)}" />
</div>
<div class="product-info">
<h1>${escapeHtml(product.title)}</h1>
<p class="preco">${formatPrice(product.price)}</p>
<p>${escapeHtml(product.description)}</p>
<div style="margin-top:12px;">
<label>Quantidade:
<input id="prod-qty" type="number" value="1" min="1" style="width:70px; margin-left:8px;"/>
</label>
</div>
<div style="margin-top:14px;">
<button id="add-to-cart-detail" class="btn-buy">Adicionar ao carrinho</button>
<a class="btn-secondary" href="loja.html" style="margin-left:8px;">Voltar</a>
</div>
</div>
 `;
 document.getElementById("add-to-cart-detail").addEventListener("click", () => {
   const qty = Math.max(1, parseInt(document.getElementById("prod-qty").value || 1, 10));
   addToCart(product.id, qty);
 });
}
/* ========== Render Carrinho (cart.html) ========== */
function renderCartPage(){
 const container = document.getElementById("cart-items");
 const summaryEl = document.getElementById("cart-summary");
 if(!container || !summaryEl) return;
 const cart = loadCart();
 if(cart.length === 0){
   container.innerHTML = "<p>Seu carrinho está vazio. <a href='loja.html'>Ver produtos</a></p>";
   summaryEl.innerHTML = "";
   return;
 }
 container.innerHTML = "";
 let total = 0;
 cart.forEach(item => {
   const p = PRODUCTS.find(x => x.id === item.id);
   if(!p) return;
   const lineTotal = p.price * item.qty;
   total += lineTotal;
   const div = document.createElement("div");
   div.className = "cart-item";
   div.innerHTML = `
<img src="${p.img}" alt="${escapeHtml(p.title)}"/>
<div style="flex:1;">
<strong>${escapeHtml(p.title)}</strong>
<p>${formatPrice(p.price)} x ${item.qty} = <strong>${formatPrice(lineTotal)}</strong></p>
<div>
<button class="btn-secondary decrease" data-id="${p.id}">-</button>
<button class="btn-secondary increase" data-id="${p.id}">+</button>
<button class="btn-secondary remove" data-id="${p.id}">Remover</button>
</div>
</div>
   `;
   container.appendChild(div);
 });
 summaryEl.innerHTML = `
<p>Total: <strong>${formatPrice(total)}</strong></p>
<p>Frete: R$ 0,00 (simulado)</p>
 `;
 // eventos
 container.querySelectorAll(".decrease").forEach(btn => {
   btn.addEventListener("click", () => {
     const id = btn.dataset.id;
     const cart = loadCart();
     const item = cart.find(i => i.id === id);
     if(item){
       updateQty(id, Math.max(0, item.qty - 1));
       renderCartPage();
     }
   });
 });
 container.querySelectorAll(".increase").forEach(btn => {
   btn.addEventListener("click", () => {
     const id = btn.dataset.id;
     const cart = loadCart();
     const item = cart.find(i => i.id === id);
     if(item){
       updateQty(id, item.qty + 1);
       renderCartPage();
     }
   });
 });
 container.querySelectorAll(".remove").forEach(btn => {
   btn.addEventListener("click", () => {
     const id = btn.dataset.id;
     removeFromCart(id);
     renderCartPage();
   });
 });
 // clear and checkout buttons
 const clearBtn = document.getElementById("clear-cart");
 if(clearBtn) {
   clearBtn.onclick = () => { if(confirm("Deseja limpar o carrinho?")){ clearCart(); renderCartPage(); } };
 }
 const checkoutBtn = document.getElementById("checkout-btn");
 if(checkoutBtn) {
   checkoutBtn.onclick = () => {
     // mock checkout
     if(confirm("Simular checkout (Compra será finalizada apenas como exemplo). Confirmar?")){
       clearCart();
       alert("Compra finalizada! Obrigada por comprar no Mundo Bruxo ✨");
       location.href = "index.html";
     }
   };
 }
}
/* ========== Filtros / Busca loja ========== */
function setupFilters(){
 const filterEl = document.getElementById("filter-house");
 const searchEl = document.getElementById("search-input");
 if(filterEl){
   filterEl.addEventListener("change", () => applyFilters());
 }
 if(searchEl){
   searchEl.addEventListener("input", () => applyFilters());
 }
}
function applyFilters(){
 const filterEl = document.getElementById("filter-house");
 const searchEl = document.getElementById("search-input");
 const house = filterEl ? filterEl.value : "";
 const search = searchEl ? (searchEl.value || "").toLowerCase() : "";
 let filtered = PRODUCTS.slice();
 if(house) filtered = filtered.filter(p => p.house === house);
 if(search) filtered = filtered.filter(p => (p.title + " " + p.description).toLowerCase().includes(search));
 renderProdutosGrid({ containerSelector: "#produtos-grid", products: filtered });
}
/* ========== Menu responsivo ========== */
function setupMenu(){
 document.querySelectorAll("#menu-toggle").forEach(btn => {
   btn.addEventListener("click", () => {
     const nav = document.getElementById("main-nav");
     if(nav) nav.classList.toggle("show");
   });
 });
 // fecha o menu ao clicar em links (mobile)
 document.addEventListener("click", (e) => {
   const nav = document.getElementById("main-nav");
   if(!nav) return;
   const isInside = e.target.closest(".nav-wrap");
   if(!isInside && nav.classList.contains("show")) nav.classList.remove("show");
 });
}
/* ========== Carousel simples ========== */
function setupCarousels() {
  document.querySelectorAll(".carousel").forEach(carousel => {
    const track = carousel.querySelector(".carousel-track");
    const items = Array.from(track.children);
    let idx = 0;

    const update = () => {
      const slideWidth = carousel.clientWidth; // largura visível do carrossel
      track.style.transform = `translateX(-${idx * slideWidth}px)`;
    };

    // Botão anterior
    carousel.querySelectorAll(".carousel-btn.prev").forEach(btn => {
      btn.addEventListener("click", () => {
        idx = (idx - 1 + items.length) % items.length;
        update();
      });
    });

    // Botão próximo
    carousel.querySelectorAll(".carousel-btn.next").forEach(btn => {
      btn.addEventListener("click", () => {
        idx = (idx + 1) % items.length;
        update();
      });
    });

    // Autoplay
    setInterval(() => {
      idx = (idx + 1) % items.length;
      update();
    }, 5000);

    // Recalcular ao redimensionar a tela
    window.addEventListener("resize", update);

    update(); // garantir posição inicial correta
  });
}

/* ========== Login/Cadastro (simples, localStorage fake) ========== */
const USERS_KEY = "mb_users_v1";
function loadUsers(){ try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch(e){ return []; } }
function saveUser(user){ const users = loadUsers(); users.push(user); localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function setupLoginForm(){
 const loginForm = document.getElementById("login-form");
 const signupForm = document.getElementById("signup-form");
 const msg = document.getElementById("login-msg");
 if(loginForm){
   loginForm.addEventListener("submit", (e) => {
     e.preventDefault();
     const email = document.getElementById("email").value.trim();
     const password = document.getElementById("password").value;
     const users = loadUsers();
     const found = users.find(u => u.email === email && u.password === password);
     if(found){
       localStorage.setItem("mb_user", JSON.stringify({ email: found.email, nome: found.nome }));
       (msg || (function(){})()).textContent = "Login efetuado com sucesso!";
       setTimeout(()=> location.href = "index.html", 800);
     } else {
       (msg || (function(){})()).textContent = "Usuário ou senha inválidos.";
     }
   });
 }
 if(signupForm){
   signupForm.addEventListener("submit", (e) => {
     e.preventDefault();
     const nome = document.getElementById("nome").value.trim();
     const email = document.getElementById("signup-email").value.trim();
     const password = document.getElementById("signup-password").value;
     if(!nome || !email || !password){ (msg || (function(){})()).textContent = "Preencha todos os campos."; return; }
     const users = loadUsers();
     if(users.find(u => u.email === email)){ (msg || (function(){})()).textContent = "Email já cadastrado."; return; }
     saveUser({ nome, email, password });
     (msg || (function(){})()).textContent = "Cadastro realizado! Faça o login.";
     signupForm.reset();
   });
 }
}
/* ========== Inicialização de página (executa dependendo da página) ========== */
document.addEventListener("DOMContentLoaded", () => {
 updateCartBadge();
 setupMenu();
 setupCarousels();
 // se loja
 if(document.querySelector("#produtos-grid")){
   renderProdutosGrid({ containerSelector: "#produtos-grid", products: PRODUCTS });
   setupFilters();
   applyFilters();
 }
 // se página de produto
 if(document.getElementById("product-detail")){
   renderProductDetail();
 }
 // se carrinho
 if(document.getElementById("cart-items")){
   renderCartPage();
 }
 // se login
 if(document.getElementById("login-form") || document.getElementById("signup-form")){
   setupLoginForm();
 }
 // atualiza badges (caso tenha mais de um elemento)
 updateCartBadge();
});
/* ========== Pequenas proteções ========== */
window.addEventListener("storage", () => updateCartBadge()); // atualiza badge se mudar em outra aba
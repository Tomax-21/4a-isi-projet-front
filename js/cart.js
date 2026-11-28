requireAuth();

const cartItemsContainer = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const clearCartBtn = document.getElementById("clear-cart-btn");
const cartItemTemplate = document.getElementById("cart-item-template");

const orderForm = document.getElementById("order-form");
const pickupAtInput = document.getElementById("pickup-at");
const orderError = document.getElementById("order-error");
const orderSuccess = document.getElementById("order-success");

function renderCart() {
    const cart = getCart();
    cartItemsContainer.innerHTML = "";

    if (cart.products.length === 0 && cart.menus.length === 0) {
        cartItemsContainer.textContent = "Votre panier est vide.";
        cartTotalEl.textContent = "0.00";
        return;
    }

    let total = 0;

    for (const menu of cart.menus) {
        total += menu.price * menu.quantity;

        const clone = cartItemTemplate.content.cloneNode(true);
        clone.querySelector(".item-name").textContent = "Menu : " + menu.name;
        clone.querySelector(".item-price").textContent = menu.price.toFixed(2);
        clone.querySelector(".item-quantity").textContent = menu.quantity;

        clone.querySelector(".decrease-btn").addEventListener("click", () => {
            changeQuantity("menus", menu.id, -1);
        });
        clone.querySelector(".increase-btn").addEventListener("click", () => {
            changeQuantity("menus", menu.id, 1);
        });
        clone.querySelector(".remove-btn").addEventListener("click", () => {
            removeItem("menus", menu.id);
        });

        cartItemsContainer.appendChild(clone);
    }

    for (const product of cart.products) {
        total += product.price * product.quantity;

        const clone = cartItemTemplate.content.cloneNode(true);
        clone.querySelector(".item-name").textContent = "Produit : " + product.name;
        clone.querySelector(".item-price").textContent = product.price.toFixed(2);
        clone.querySelector(".item-quantity").textContent = product.quantity;

        clone.querySelector(".decrease-btn").addEventListener("click", () => {
            changeQuantity("products", product.id, -1);
        });
        clone.querySelector(".increase-btn").addEventListener("click", () => {
            changeQuantity("products", product.id, 1);
        });
        clone.querySelector(".remove-btn").addEventListener("click", () => {
            removeItem("products", product.id);
        });

        cartItemsContainer.appendChild(clone);
    }

    cartTotalEl.textContent = total.toFixed(2);
}

function changeQuantity(type, id, delta) {
    const cart = getCart();
    const list = cart[type];

    for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) {
            list[i].quantity += delta;
            if (list[i].quantity <= 0) {
                list.splice(i, 1);
            }
            break;
        }
    }

    saveCart(cart);
    renderCart();
}

function removeItem(type, id) {
    const cart = getCart();
    const updatedList = [];

    for (const item of cart[type]) {
        if (item.id !== id) {
            updatedList.push(item);
        }
    }

    cart[type] = updatedList;
    saveCart(cart);
    renderCart();
}

clearCartBtn.addEventListener("click", () => {
    saveCart({ products: [], menus: [] });
    renderCart();
});

orderForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    orderError.textContent = "";
    orderSuccess.textContent = "";

    const cart = getCart();
    if (cart.products.length === 0 && cart.menus.length === 0) {
        orderError.textContent = "Votre panier est vide.";
        return;
    }

    const productsPayload = [];
    for (const p of cart.products) {
        productsPayload.push({
            product_id: p.id,
            quantity: p.quantity
        });
    }

    const menusPayload = [];
    for (const m of cart.menus) {
        menusPayload.push({
            menu_id: m.id,
            quantity: m.quantity
        });
    }

    const orderData = {
        pickup_at: new Date(pickupAtInput.value).toISOString(),
        products: productsPayload,
        menus: menusPayload
    };

    try {
        const createdOrder = await apiRequest("/orders", "POST", orderData);
        saveCart({ products: [], menus: [] });
        orderForm.reset();
        renderCart();
        orderSuccess.textContent = "Commande n°" + createdOrder.id + " enregistrée avec succès !";
    } catch (error) {
        orderError.textContent = error.message;
    }
});

renderCart();
function getCart() {
    const rawCart = localStorage.getItem("cart");
    if (!rawCart) {
        return { products: [], menus: [] };
    }
    return JSON.parse(rawCart);
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart(type, item) {
    const cart = getCart();
    const list = cart[type];

    for (const line of list) {
        if (line.id === item.id) {
            line.quantity += 1;
            saveCart(cart);
            alert("Quantité mise à jour dans le panier : " + item.name);
            return;
        }
    }

    list.push({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1
    });
    saveCart(cart);
    alert("Ajouté au panier : " + item.name);
}
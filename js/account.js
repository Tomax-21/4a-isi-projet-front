requireAuth();

const passwordForm = document.getElementById("password-form");
const passwordError = document.getElementById("password-error");
const passwordSuccess = document.getElementById("password-success");
const ordersList = document.getElementById("orders-list");
const ordersError = document.getElementById("orders-error");
const orderTemplate = document.getElementById("order-template");

passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  passwordError.textContent = "";
  passwordSuccess.textContent = "";

  const oldPassword = document.getElementById("old-password").value;
  const newPassword = document.getElementById("new-password").value;

  try {
    const data = await apiRequest("/users/me/password", "PATCH", {
      old_password: oldPassword,
      new_password: newPassword,
    });

    passwordSuccess.textContent = data.message;
    passwordForm.reset();
  } catch (error) {
    passwordError.textContent = error.message;
  }
});


function formatOrderItems(order) {
    const itemsText = [];

    for (const menu of order.menus) {
        itemsText.push(menu.quantity + "x " + menu.name);
    }

    for (const product of order.products) {
        itemsText.push(product.quantity + "x " + product.name);
    }

    return itemsText.join(", ");
}

async function loadOrders() {
    ordersError.textContent = "";
    ordersList.innerHTML = "";

    try {
        const orders = await apiRequest("/orders/me");

        if (orders.length === 0) {
            ordersList.textContent = "Vous n'avez passé aucune commande pour le moment.";
            return;
        }

        for (const order of orders) {
            const clone = orderTemplate.content.cloneNode(true);

            clone.querySelector(".order-id").textContent = order.id;
            clone.querySelector(".order-status").textContent = order.status;
            clone.querySelector(".order-pickup").textContent = new Date(order.pickup_at).toLocaleString("fr-FR");
            clone.querySelector(".order-items").textContent = formatOrderItems(order);
            clone.querySelector(".order-total").textContent = order.total.toFixed(2);

            const cancelBtn = clone.querySelector(".cancel-btn");
            if (order.status.toLowerCase() === "pending") {
                cancelBtn.addEventListener("click", () => {
                    cancelOrder(order.id);
                });
            } else {
                cancelBtn.hidden = true;
            }

            ordersList.appendChild(clone);
        }
    } catch (error) {
        ordersError.textContent = error.message;
    }
}

async function cancelOrder(orderId) {
    if (!confirm("Annuler la commande n°" + orderId + " ?")) {
        return;
    }

    ordersError.textContent = "";

    try {
        await apiRequest("/orders/" + orderId + "/cancel", "PATCH");
        loadOrders();
    } catch (error) {
        ordersError.textContent = error.message;
    }
}

loadOrders();
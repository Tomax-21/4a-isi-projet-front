if (localStorage.getItem("role") !== "admin") {
    window.location.href = "index.html";
}


const closureForm = document.getElementById("closure-form");
const closureDateInput = document.getElementById("closure-date");
const closureReasonInput = document.getElementById("closure-reason");
const closureFormError = document.getElementById("closure-form-error");

const closuresError = document.getElementById("closures-error");
const closuresList = document.getElementById("closures-list");
const closureTemplate = document.getElementById("closure-template");

const adminOrdersError = document.getElementById("admin-orders-error");
const adminOrdersList = document.getElementById("admin-orders-list");
const adminOrderTemplate = document.getElementById("admin-order-template");


async function loadClosures() {
    closuresError.textContent = "";
    closuresList.innerHTML = "";

    try {
        const closures = await apiRequest("/closures");

        if (closures.length === 0) {
            closuresList.textContent = "Aucun jour de fermeture enregistré.";
            return;
        }

        for (const closure of closures) {
            const clone = closureTemplate.content.cloneNode(true);

            clone.querySelector(".closure-date").textContent = closure.date;

            const reasonEl = clone.querySelector(".closure-reason");
            if (closure.reason) {
                reasonEl.textContent = "Motif : " + closure.reason;
            } else {
                reasonEl.textContent = "Motif : Non précisé";
            }

            const deleteBtn = clone.querySelector(".delete-btn");
            deleteBtn.addEventListener("click", () => {
                deleteClosure(closure.id, closure.date);
            });

            closuresList.appendChild(clone);
        }
    } catch (error) {
        closuresError.textContent = error.message;
    }
}

closureForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    closureFormError.textContent = "";

    const closureData = {
        date: closureDateInput.value,
        reason: closureReasonInput.value.trim() || null
    };

    try {
        await apiRequest("/closures", "POST", closureData);
        closureForm.reset();
        loadClosures();
    } catch (error) {
        closureFormError.textContent = error.message;
    }
});

async function deleteClosure(closureId, closureDate) {
    if (!confirm("Supprimer le jour de fermeture du " + closureDate + " ?")) {
        return;
    }

    try {
        await apiRequest("/closures/" + closureId, "DELETE");
        loadClosures();
    } catch (error) {
        closuresError.textContent = error.message;
    }
}


const usersError = document.getElementById("users-error");
const usersList = document.getElementById("users-list");
const userTemplate = document.getElementById("user-template");

async function loadUsers() {
    usersError.textContent = "";
    usersList.innerHTML = "";

    try {
        const users = await apiRequest("/users");

        if (users.length === 0) {
            usersList.textContent = "Aucun utilisateur trouvé.";
            return;
        }

        for (const user of users) {
            const clone = userTemplate.content.cloneNode(true);

            clone.querySelector(".user-username").textContent = user.username;
            clone.querySelector(".user-role").textContent = user.role;
            clone.querySelector(".user-id").textContent = user.id;

            const statusEl = clone.querySelector(".user-status");
            const toggleBtn = clone.querySelector(".toggle-block-btn");

            if (user.is_blocked) {
                statusEl.textContent = "Statut : Banni";
                toggleBtn.textContent = "Débannir";
            } else {
                statusEl.textContent = "Statut : Actif";
                toggleBtn.textContent = "Bannir";
            }

            toggleBtn.addEventListener("click", () => {
                toggleBlockUser(user);
            });

            usersList.appendChild(clone);
        }
    } catch (error) {
        usersError.textContent = error.message;
    }
}

async function toggleBlockUser(user) {
    const newBlockedState = !user.is_blocked;

    let action;

    if (newBlockedState) {
        action = "bannir"
    }
    else {
        action = "débannir"
    }

    if (!confirm("Voulez-vous vraiment " + action + " l'utilisateur '" + user.username + "' ?")) {
        return;
    }

    usersError.textContent = "";

    try {
        await apiRequest("/users/" + user.id + "/block", "PATCH", {
            is_blocked: newBlockedState
        });
        loadUsers();
    } catch (error) {
        usersError.textContent = error.message;
    }
}

const ORDER_STATUSES = [
    { value: "pending", label: "En attente" },
    { value: "ready", label: "Prête" },
    { value: "picked_up", label: "Récupérée" },
    { value: "cancelled", label: "Annulée" },
    { value: "not_honored", label: "Non honorée" }
];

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

async function loadAllOrders() {
    adminOrdersError.textContent = "";
    adminOrdersList.innerHTML = "";

    try {
        // const orders = await apiRequest("/orders");
        const orders = [
            {
                id: 14,
                user_id: 3,
                status: "pending",
                pickup_at: "2026-11-29T11:30:00Z",
                total: 11.0,
                menus: [{ name: "Menu Classique", quantity: 1 }],
                products: [{ name: "Sandwich Poulet", quantity: 1 }]
            },
            {
                id: 15,
                user_id: 7,
                status: "ready",
                pickup_at: "2026-11-29T12:00:00Z",
                total: 3.5,
                menus: [],
                products: [{ name: "Cookie", quantity: 2 }]
            }
        ];
        if (orders.length === 0) {
            adminOrdersList.textContent = "Aucune commande enregistrée.";
            return;
        }

        for (const order of orders) {
            const clone = adminOrderTemplate.content.cloneNode(true);

            clone.querySelector(".order-id").textContent = order.id;
            clone.querySelector(".order-user-id").textContent = order.user_id;
            clone.querySelector(".order-pickup").textContent = new Date(order.pickup_at).toLocaleString("fr-FR");
            clone.querySelector(".order-items").textContent = formatOrderItems(order);
            clone.querySelector(".order-total").textContent = order.total.toFixed(2);

            const statusSelect = clone.querySelector(".order-status-select");

            for (const statusOption of ORDER_STATUSES) {
                const option = document.createElement("option");
                option.value = statusOption.value;
                option.textContent = statusOption.label;
                if (order.status === statusOption.value) {
                    option.selected = true;
                }
                statusSelect.appendChild(option);
            }

            statusSelect.addEventListener("change", () => {
                updateOrderStatus(order.id, statusSelect.value);
            });

            adminOrdersList.appendChild(clone);
        }
    } catch (error) {
        adminOrdersError.textContent = error.message;
    }
}

async function updateOrderStatus(orderId, newStatus) {
    adminOrdersError.textContent = "";

    try {
        await apiRequest("/orders/" + orderId + "/status", "PATCH", {
            status: newStatus
        });
    } catch (error) {
        await loadAllOrders();
        adminOrdersError.textContent = error.message;
    }
}

loadAllOrders();
loadClosures();
loadUsers();
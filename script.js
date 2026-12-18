
// BloomDesk - Customer Support Agent
// Connected with FastAPI, Groq AI and Hindsight Memory

const $ = (id) => document.getElementById(id);

// Initial ticket data
let tickets = [
    { name: "Sarah", subject: "Payment issue", priority: "High", status: "Open" },
    { name: "John", subject: "Order not delivered", priority: "Medium", status: "In Progress" },
    { name: "Emily", subject: "Account access", priority: "Low", status: "Resolved" }
];

// Show notification message
function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Navigation between pages
function showPage(pageName) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.add("hidden");
    });

    const selectedPage = $(pageName);

    if (!selectedPage) return;

    selectedPage.classList.remove("hidden");

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const pageNames = {
        dashboard: "Dashboard",
        inbox: "Inbox",
        tickets: "Tickets",
        customers: "Customers",
        analytics: "Analytics",
        settings: "Settings"
    };

    $("breadcrumbPage").textContent = pageNames[pageName] || "Dashboard";

    $("pageTitle").textContent =
        pageName === "dashboard"
            ? "Good evening, Admin! 👋"
            : pageNames[pageName];

    if (pageName === "tickets") {
        renderTickets();
    }
}

// Navigation buttons
document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// View all buttons
document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.goto);
    });
});

// Ticket modal
function openTicketModal() {
    $("ticketModal").classList.remove("hidden");
}

function closeTicketModal() {
    $("ticketModal").classList.add("hidden");
}

$("newTicketBtn").addEventListener("click", openTicketModal);
$("ticketsNewBtn").addEventListener("click", openTicketModal);
$("closeModal").addEventListener("click", closeTicketModal);

// Close modal when clicking outside
$("ticketModal").addEventListener("click", (event) => {
    if (event.target === $("ticketModal")) {
        closeTicketModal();
    }
});

// Create a new ticket
$("ticketForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("customerName").value.trim();
    const subject = $("ticketSubject").value.trim();
    const priority = $("ticketPriority").value;

    if (!name || !subject) {
        showToast("Please complete all ticket details.");
        return;
    }

    const newTicket = {
        name: name,
        subject: subject,
        priority: priority,
        status: "Open"
    };

    tickets.unshift(newTicket);

    updateTicketStats();
    renderTickets();
    renderRecentTickets();

    $("ticketForm").reset();
    closeTicketModal();

    addActivity("New ticket created", name + " submitted: " + subject);

    showToast("Ticket created successfully!");
});

// Render tickets in the tickets page
function renderTickets() {
    const table = $("allTicketsBody");

    table.innerHTML = "";

    tickets.forEach((ticket, index) => {
        const row = document.createElement("tr");

        const priorityClass = ticket.priority.toLowerCase();

        const statusClass = ticket.status
            .toLowerCase()
            .replace(" ", "-");

        row.innerHTML = `
            <td>${escapeHTML(ticket.name)}</td>
            <td>${escapeHTML(ticket.subject)}</td>
            <td><span class="priority ${priorityClass}">
                ${escapeHTML(ticket.priority)}
            </span></td>
            <td><span class="status ${statusClass}">
                ${escapeHTML(ticket.status)}
            </span></td>
            <td>
                <button class="text-button resolve-ticket"
                    data-index="${index}">
                    ${ticket.status === "Resolved" ? "Resolved" : "Resolve"}
                </button>
            </td>
        `;

        table.appendChild(row);
    });

    document.querySelectorAll(".resolve-ticket").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);

            if (tickets[index].status === "Resolved") {
                showToast("This ticket is already resolved.");
                return;
            }

            tickets[index].status = "Resolved";

            renderTickets();
            renderRecentTickets();
            updateTicketStats();

            addActivity(
                "Ticket resolved",
                tickets[index].name + "'s issue was resolved."
            );

            showToast("Ticket marked as resolved!");
        });
    });
}

// Render recent tickets on dashboard
function renderRecentTickets() {
    const table = $("ticketTableBody");

    table.innerHTML = "";

    tickets.slice(0, 5).forEach(ticket => {
        const row = document.createElement("tr");

        const priorityClass = ticket.priority.toLowerCase();

        const statusClass = ticket.status
            .toLowerCase()
            .replace(" ", "-");

        row.innerHTML = `
            <td>
                <div class="customer-cell">
                    <span class="mini-avatar purple-bg">
                        ${escapeHTML(ticket.name.charAt(0).toUpperCase())}
                    </span>
                    ${escapeHTML(ticket.name)}
                </div>
            </td>
            <td>${escapeHTML(ticket.subject)}</td>
            <td><span class="priority ${priorityClass}">
                ${escapeHTML(ticket.priority)}
            </span></td>
            <td><span class="status ${statusClass}">
                ${escapeHTML(ticket.status)}
            </span></td>
        `;

        table.appendChild(row);
    });
}

// Update ticket statistics
function updateTicketStats() {
    $("totalTickets").textContent = 128 + Math.max(0, tickets.length - 3);

    const openCount = tickets.filter(ticket =>
        ticket.status === "Open" ||
        ticket.status === "In Progress"
    ).length;

    const resolvedCount = tickets.filter(ticket =>
        ticket.status === "Resolved"
    ).length;

    $("openTickets").textContent = 24 + Math.max(0, openCount - 2);

    $("resolvedTickets").textContent =
        96 + Math.max(0, resolvedCount - 1);
}

// Add activity to dashboard
function addActivity(title, description) {
    const activityList = $("activityList");

    const item = document.createElement("div");
    item.className = "activity-item";

    item.innerHTML = `
        <span class="activity-dot purple-dot"></span>
        <div>
            <strong>${escapeHTML(title)}</strong>
            <p>${escapeHTML(description)}</p>
            <small>Just now</small>
        </div>
    `;

    activityList.prepend(item);
}

// Prevent HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ====================================
// CHAT FUNCTIONALITY - REAL AI BACKEND
// ====================================

$("chatForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const input = $("chatInput");
    const message = input.value.trim();

    if (!message) return;

    addChatMessage(message, "sent", "You");
    input.value = "";

    try {
        const response = await fetch("https://bloomdesk-backend.onrender.com/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customer_id: "C101",
                message: message
            })
        });

        if (!response.ok) {
            throw new Error("Backend request failed: " + response.status);
        }

        const data = await response.json();

        addChatMessage(
            data.reply,
            "received",
            "AI Support Agent"
        );

        console.log("Intent:", data.intent);
        console.log("Sentiment:", data.sentiment);
        console.log("Memory:", data.memory_status);
        console.log("Memories used:", data.memories_used);

    } catch (error) {
        console.error("Chat error:", error);

        addChatMessage(
            "Sorry, the AI service is currently unavailable. Please try again.",
            "received",
            "Support Agent"
        );
    }
});

// Add a chat message
function addChatMessage(message, type, sender) {
    const chat = $("chatMessages");

    const messageElement = document.createElement("div");
    messageElement.className = "message " + type;

    if (type === "received") {
        const avatar = document.createElement("div");
        avatar.className = "chat-avatar";
        avatar.textContent = sender.charAt(0);

        messageElement.appendChild(avatar);
    }

    const content = document.createElement("div");
    const paragraph = document.createElement("p");
    const small = document.createElement("small");

    paragraph.textContent = message;
    small.textContent = sender + " · " +
        new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    content.appendChild(paragraph);
    content.appendChild(small);

    messageElement.appendChild(content);
    chat.appendChild(messageElement);

    chat.scrollTop = chat.scrollHeight;
}

// Start chat button
$("startChatBtn").addEventListener("click", () => {
    showPage("inbox");
    showToast("Customer inbox opened!");
});

// Help button
$("helpBtn").addEventListener("click", () => {
    showPage("inbox");
    showToast("You can contact support here.");
});

// Dark mode
function toggleTheme() {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    $("themeBtn").textContent = isDark ? "☀" : "☾";

    localStorage.setItem("bloomdesk-theme", isDark ? "dark" : "light");
}

$("themeBtn").addEventListener("click", toggleTheme);
$("settingsThemeBtn").addEventListener("click", toggleTheme);

// Load saved theme
const savedTheme = localStorage.getItem("bloomdesk-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
    $("themeBtn").textContent = "☀";
}

// Notification button
$("notificationBtn").addEventListener("click", () => {
    showToast("You have 4 unread notifications.");
});

// Test notification from settings
$("settingsNotifyBtn").addEventListener("click", () => {
    showToast("Notification test successful!");
});

// Login functionality
$("loginForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value.trim();

    if (!email || !password) {
        showToast("Please enter email and password.");
        return;
    }

    $("loginModal").classList.add("hidden");

    showToast("Welcome to BloomDesk!");

    $("loginForm").reset();
});

// Logout functionality
$("logoutBtn").addEventListener("click", () => {
    $("loginModal").classList.remove("hidden");
    showToast("You have logged out.");
});

// Search functionality
$("searchInput").addEventListener("input", (event) => {
    const searchTerm = event.target.value.toLowerCase().trim();

    const visibleTickets = tickets.filter(ticket =>
        ticket.name.toLowerCase().includes(searchTerm) ||
        ticket.subject.toLowerCase().includes(searchTerm) ||
        ticket.status.toLowerCase().includes(searchTerm)
    );

    if (searchTerm) {
        showPage("tickets");

        const table = $("allTicketsBody");
        table.innerHTML = "";

        visibleTickets.forEach(ticket => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(ticket.name)}</td>
                <td>${escapeHTML(ticket.subject)}</td>
                <td>${escapeHTML(ticket.priority)}</td>
                <td>${escapeHTML(ticket.status)}</td>
                <td>—</td>
            `;

            table.appendChild(row);
        });
    } else {
        renderTickets();
    }
});

// Today's date
$("todayDate").textContent = new Date().toLocaleDateString(
    "en-IN",
    {
        day: "numeric",
        month: "long",
        year: "numeric"
    }
);

// Initial rendering
renderTickets();
renderRecentTickets();
updateTicketStats();

// Open dashboard
showPage("dashboard");

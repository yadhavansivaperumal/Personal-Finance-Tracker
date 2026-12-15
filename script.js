const form = document.getElementById("transactionForm");

let transactions = JSON.parse(
    localStorage.getItem("financeTransactions") || "[]"
);

const money = amount =>
    "₹" + amount.toLocaleString("en-IN");

const financeChart = new Chart(
    document.getElementById("financeChart"),
    {
        type: "line",
        data: {
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                     "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
            datasets: [
                {
                    label: "Income",
                    data: Array(12).fill(0),
                    borderColor: "#9864ed",
                    backgroundColor: "rgba(152,100,237,0.15)",
                    fill: true,
                    tension: 0.4
                },
                {
                    label: "Expenses",
                    data: Array(12).fill(0),
                    borderColor: "#40d6d0",
                    backgroundColor: "rgba(64,214,208,0.1)",
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: "white" }
                }
            },
            scales: {
                x: {
                    ticks: { color: "#aaa" },
                    grid: { color: "#292832" }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#aaa" },
                    grid: { color: "#292832" }
                }
            }
        }
    }
);

const expenseChart = new Chart(
    document.getElementById("expenseChart"),
    {
        type: "doughnut",
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    "#9864ed", "#40d6d0",
                    "#f16c91", "#5a9cf5",
                    "#e9b95b", "#a78bfa"
                ],
                borderWidth: 2,
                borderColor: "#15151b"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "70%",
            plugins: {
                legend: {
                    display: true,
                    labels: { color: "white" }
                }
            }
        }
    }
);

function updateDashboard() {

    let income = 0;
    let expense = 0;

    transactions.forEach(item => {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });

    const balance = income - expense;

    document.getElementById("balance").textContent = money(balance);
    document.getElementById("income").textContent = money(income);
    document.getElementById("expense").textContent = money(expense);
    document.getElementById("savings").textContent = money(balance);

    const monthlyIncome = Array(12).fill(0);
    const monthlyExpense = Array(12).fill(0);

    const categories = {};

    transactions.forEach(item => {
        const month = new Date(item.date).getMonth();

        if (item.type === "income") {
            monthlyIncome[month] += item.amount;
        } else {
            monthlyExpense[month] += item.amount;
            categories[item.category] =
                (categories[item.category] || 0) + item.amount;
        }
    });

    financeChart.data.datasets[0].data = monthlyIncome;
    financeChart.data.datasets[1].data = monthlyExpense;
    financeChart.update();

    expenseChart.data.labels = Object.keys(categories);
    expenseChart.data.datasets[0].data = Object.values(categories);
    expenseChart.update();

    renderTransactions();

    document.getElementById("categoryList").textContent =
        Object.keys(categories).length
            ? Object.entries(categories)
                .map(([name, amount]) => `${name}: ${money(amount)}`)
                .join(" | ")
            : "No expenses yet";

    localStorage.setItem(
        "financeTransactions",
        JSON.stringify(transactions)
    );
}

function renderTransactions() {

    const list = document.getElementById("transactionList");
    list.replaceChildren();

    transactions.forEach((item, index) => {

        const row = document.createElement("tr");

        const description = document.createElement("td");
        description.textContent = item.description;

        const category = document.createElement("td");
        category.textContent = item.category;

        const amount = document.createElement("td");
        amount.textContent =
            (item.type === "income" ? "+" : "-") + money(item.amount);

        const action = document.createElement("td");

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.style.padding = "6px";

        button.addEventListener("click", () => {
            transactions.splice(index, 1);
            updateDashboard();
        });

        action.appendChild(button);

        row.append(description, category, amount, action);
        list.appendChild(row);
    });
}

form.addEventListener("submit", event => {

    event.preventDefault();

    const description =
        document.getElementById("description").value.trim();

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const category =
        document.getElementById("category").value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Enter valid details!");
        return;
    }

    transactions.unshift({
        description,
        amount,
        type,
        category,
        date: new Date().toISOString()
    });

    form.reset();
    updateDashboard();
});
const menuLinks = document.querySelectorAll(".sidebar nav a");

const pageContent = document.querySelectorAll(
    ".cards, .dashboard > .box"
);

const pageNames = {
    overview: "Overview",
    transactions: "Transactions",
    expenses: "All Expense",
    payments: "Payments",
    goals: "Saving Goals"
};

function showPage(page) {

    pageContent.forEach(section => {

        if (page === "overview") {
            section.style.display = "";
        }
        else if (
            page === "transactions" &&
            (
                section.id === "transactions" ||
                section.id === "addTransactionBox"
            )
        ) {
            section.style.display = "block";
        }
        else if (section.id === page) {
            section.style.display = "block";
        }
        else {
            section.style.display = "none";
        }
    });

    document.querySelector("header h3").textContent =
        pageNames[page];

    menuLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + page
        );
    });

    window.scrollTo(0, 0);
}

menuLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const page = this.getAttribute("href").substring(1);

        showPage(page);
    });
});

// Initial dashboard
showPage("overview");
updateDashboard();

const form = document.getElementById("transactionForm");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const expenseBtn = document.getElementById("expenseBtn");
const incomeBtn = document.getElementById("incomeBtn");
const submitBtn = document.getElementById("submitBtn");

const transactionList = document.getElementById("transactionList");
const monthFilter = document.getElementById("monthFilter");
const searchInput = document.getElementById("search");
const filterType = document.getElementById("filterType");

// CURRENT TRANSACTION TYPE

let currentType = "expense";

// INCOME CATEGORIES

const incomeCategories = [
    "Salary",
    "Business Income",
    "Rent Received",
    "Freelancing",
    "Interest",
    "Bonus",
    "Investment Return",
    "Pension",
    "Gift Received",
    "Other Income"
];

// EXPENSE CATEGORIES

const expenseCategories = [
    "Food & Grocery",
    "Electricity Bill",
    "Water Bill",
    "House Rent",
    "Education",
    "Medical",
    "Transport",
    "Shopping",
    "Mobile Recharge",
    "Internet Bill",
    "Entertainment",
    "Other Expense"
];

// LOAD SAVED DATA

let transactions = [];

try {
    const saved = localStorage.getItem("homeExpenses");

    if (saved) {
        const data = JSON.parse(saved);

        if (Array.isArray(data)) {
            transactions = data.filter(item =>
                item &&
                (item.type === "income" || item.type === "expense") &&
                typeof item.title === "string" &&
                typeof item.amount === "number" &&
                Number.isFinite(item.amount) &&
                item.amount > 0 &&
                typeof item.category === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(item.date)
            );
        }
    }
} catch (error) {
    console.error("Storage loading error:", error);
}

// SAVE DATA

function saveData() {
    try {
        localStorage.setItem(
            "homeExpenses",
            JSON.stringify(transactions)
        );
    } catch (error) {
        alert("Unable to save data. Browser storage may be full.");
    }
}

// DATE SETUP

const today = new Date();

function localDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

dateInput.value = localDate(today);
monthFilter.value = localDate(today).slice(0, 7);

// MONEY FORMAT

function money(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

// HTML ESCAPE

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// =================================
// CHANGE INCOME / EXPENSE MODE
// =================================

function updateCategories() {

    const categories = currentType === "income"
        ? incomeCategories
        : expenseCategories;

    categoryInput.innerHTML = "";

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryInput.appendChild(option);

    });
}

function setTransactionType(type) {

    currentType = type;

    if (type === "income") {

        incomeBtn.classList.add("income-active");
        expenseBtn.classList.remove("expense-active");

        submitBtn.textContent = "+ Add Income";
        submitBtn.classList.add("income-submit");

        titleInput.placeholder = "e.g. Salary, Business, Rent";

    } else {

        expenseBtn.classList.add("expense-active");
        incomeBtn.classList.remove("income-active");

        submitBtn.textContent = "+ Add Expense";
        submitBtn.classList.remove("income-submit");

        titleInput.placeholder = "e.g. Grocery, Electricity, Rent";

    }

    updateCategories();
}

// =================================
// ADD TRANSACTION
// =================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid details.");
        return;
    }

    if (date > localDate(new Date())) {
        alert("Future dates are not allowed.");
        return;
    }

    const transaction = {

        id: crypto.randomUUID(),

        title: title,

        amount: amount,

        type: currentType,

        category: category,

        date: date

    };

    transactions.push(transaction);

    saveData();

    form.reset();

    dateInput.value = localDate(new Date());

    setTransactionType(currentType);

    updateDashboard();

    alert(
        currentType === "income"
            ? "Income added successfully!"
            : "Expense added successfully!"
    );

});

// =================================
// SELECT MONTH DATA
// =================================

function getMonthlyData() {

    const selectedMonth = monthFilter.value;

    return transactions.filter(item =>
        item.date.startsWith(selectedMonth)
    );
}

// =================================
// UPDATE DASHBOARD
// =================================

function updateDashboard() {

    const data = getMonthlyData();

    let totalIncome = 0;
    let totalExpense = 0;

    data.forEach(item => {

        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }

    });

    const balance = totalIncome - totalExpense;

    // MAIN CARDS

    document.getElementById("income").textContent =
        money(totalIncome);

    document.getElementById("expense").textContent =
        money(totalExpense);

    document.getElementById("balance").textContent =
        money(balance);

    document.getElementById("savings").textContent =
        money(balance);

    // BALANCE COLOR

    document.getElementById("balance").style.color =
        balance < 0 ? "#dc2626" : "#16a34a";

    // MONTHLY REPORT

    document.getElementById("reportIncome").textContent =
        money(totalIncome);

    document.getElementById("reportExpense").textContent =
        money(totalExpense);

    document.getElementById("reportSavings").textContent =
        money(balance);

    document.getElementById("reportCount").textContent =
        data.length;

    // INCOME USAGE

    const percentage = totalIncome > 0
        ? (totalExpense / totalIncome) * 100
        : 0;

    document.getElementById("usagePercent").textContent =
        percentage.toFixed(1) + "%";

    document.getElementById("progressFill").style.width =
        Math.min(percentage, 100) + "%";

    displayTransactions();
}

// =================================
// DISPLAY TRANSACTION HISTORY
// =================================

function displayTransactions() {

    const data = getMonthlyData();

    const search = searchInput.value.toLowerCase();

    const type = filterType.value;

    let filtered = data.filter(item => {

        const matchesSearch =
            item.title.toLowerCase().includes(search) ||
            item.category.toLowerCase().includes(search);

        const matchesType =
            type === "all" || item.type === type;

        return matchesSearch && matchesType;

    });

    filtered.sort((a, b) =>
        b.date.localeCompare(a.date) ||
        String(b.id).localeCompare(String(a.id))
    );

    transactionList.innerHTML = "";

    document.getElementById("emptyMessage").style.display =
        filtered.length === 0 ? "block" : "none";

    filtered.forEach(item => {

        const row = document.createElement("tr");

        const isIncome = item.type === "income";

        row.innerHTML = `

            <td>
                ${escapeHTML(item.title)}
                <br>
                <small>${isIncome ? "Income" : "Expense"}</small>
            </td>

            <td>${escapeHTML(item.category)}</td>

            <td>${escapeHTML(item.date)}</td>

            <td class="${isIncome ? "amount-income" : "amount-expense"}">
                ${isIncome ? "+" : "-"}${money(item.amount)}
            </td>

            <td>
                <button class="edit-btn" data-action="edit">
                    Edit
                </button>

                <button class="delete-btn" data-action="delete">
                    Delete
                </button>
            </td>

        `;

        row.querySelectorAll("button").forEach(button => {
            button.dataset.id = item.id;
        });

        transactionList.appendChild(row);

    });
}

// =================================
// EDIT AND DELETE
// =================================

transactionList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = button.dataset.id;

    const item = transactions.find(
        transaction => String(transaction.id) === String(id)
    );

    if (!item) return;

    // DELETE

    if (button.dataset.action === "delete") {

        if (confirm("Delete this transaction?")) {

            transactions = transactions.filter(
                transaction => String(transaction.id) !== String(id)
            );

            saveData();

            updateDashboard();

        }

    }

    // EDIT

    if (button.dataset.action === "edit") {

        const newTitle = prompt(
            "Enter new title:",
            item.title
        );

        if (newTitle === null) return;

        if (!newTitle.trim()) {
            alert("Title cannot be empty.");
            return;
        }

        const newAmount = prompt(
            "Enter new amount:",
            item.amount
        );

        if (newAmount === null) return;

        const amount = Number(newAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Enter a valid amount.");
            return;
        }

        const newDate = prompt(
            "Enter date (YYYY-MM-DD):",
            item.date
        );

        if (newDate === null) return;

        const validDate = /^\d{4}-\d{2}-\d{2}$/.test(newDate) &&
            !Number.isNaN(Date.parse(newDate + "T00:00:00")) &&
            newDate <= localDate(new Date());

        if (!validDate) {
            alert("Enter a valid date in YYYY-MM-DD format.");
            return;
        }

        item.title = newTitle.trim();
        item.amount = amount;
        item.date = newDate;

        saveData();

        updateDashboard();

        alert("Transaction updated successfully!");

    }

});

// =================================
// FILTERS
// =================================

monthFilter.addEventListener("change", updateDashboard);

searchInput.addEventListener("input", displayTransactions);

filterType.addEventListener("change", displayTransactions);

// INITIALIZE

setTransactionType("expense");

updateDashboard();

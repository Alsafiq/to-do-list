const KUNCI_STORAGE = "todo-list-tugas";

// Ambil elemen
const form = document.getElementById("todo-form");
const taskInput = document.getElementById("todo-input");
const dateInput = document.getElementById("date-input");
const filterInput = document.getElementById("filter-input");
const filterButton = document.getElementById("filter-button");
const clearButton = document.getElementById("clear-button");
const errorMessage = document.getElementById("error-message");
const todoList = document.getElementById("todo-table-body");

// Bonus: baca daftar tugas dari localStorage (JSON.parse)
function loadTasks() {
    try {
        const data = JSON.parse(localStorage.getItem(KUNCI_STORAGE));
        if (!Array.isArray(data)) return [];
        return data.filter(function (t) {
            return t && typeof t.text === "string";
        });
    } catch (e) {
        return [];
    }
}

// Bonus: simpan daftar tugas ke localStorage (JSON.stringify)
function saveTasks() {
    try {
        localStorage.setItem(KUNCI_STORAGE, JSON.stringify(tasks));
    } catch (e) {
        // penyimpanan tidak tersedia, aplikasi tetap berjalan
    }
}

let tasks = loadTasks();

// Validasi: pesan tampil di halaman, bukan alert
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    taskInput.classList.add("invalid");
    taskInput.setAttribute("aria-invalid", "true");
}

function hideError() {
    errorMessage.hidden = true;
    taskInput.classList.remove("invalid");
    taskInput.removeAttribute("aria-invalid");
}

function formatDate(value) {
    if (!value) return "-";
    const parts = value.split("-");
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (isNaN(date)) return value;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

// Create
function addTask(event) {
    event.preventDefault();
    const text = taskInput.value.trim();

    if (text === "") {
        showError("Tugas tidak boleh kosong!");
        taskInput.focus();
        return;
    }

    hideError();
    tasks.push({ id: Date.now(), text: text, date: dateInput.value, done: false });
    saveTasks();

    taskInput.value = "";
    dateInput.value = "";
    filterInput.value = "";
    render();
    taskInput.focus();
}

// Update: tandai selesai / batalkan
function toggleTask(id) {
    const task = tasks.find(function (t) {
        return t.id === id;
    });
    if (task) {
        task.done = !task.done;
        saveTasks();
        render();
    }
}

// Delete
function deleteTask(id) {
    tasks = tasks.filter(function (t) {
        return t.id !== id;
    });
    saveTasks();
    render();
}

function clearAllTasks() {
    tasks = [];
    saveTasks();
    render();
}

// Read: tampilkan daftar (sekaligus menerapkan filter)
function render() {
    todoList.replaceChildren();

    const keyword = filterInput.value.trim().toLowerCase();
    const visible = tasks.filter(function (t) {
        return t.text.toLowerCase().includes(keyword);
    });

    if (visible.length === 0) {
        const emptyRow = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 4;
        emptyCell.className = "kosong";
        emptyCell.textContent = tasks.length === 0
            ? "Belum ada tugas. Tulis tugas pertamamu di atas."
            : "Tugas tidak ditemukan.";
        emptyRow.appendChild(emptyCell);
        todoList.appendChild(emptyRow);
        return;
    }

    visible.forEach(function (task) {
        const row = document.createElement("tr");

        const taskCell = document.createElement("td");
        taskCell.className = "task-text" + (task.done ? " done" : "");
        taskCell.textContent = task.text;

        const dateCell = document.createElement("td");
        dateCell.className = "tanggal";
        dateCell.textContent = formatDate(task.date);

        const statusCell = document.createElement("td");
        statusCell.className = "status" + (task.done ? " selesai" : "");
        statusCell.textContent = task.done ? "Selesai" : "Menunggu";

        const actionCell = document.createElement("td");
        actionCell.className = "aksi";

        const doneButton = document.createElement("button");
        doneButton.type = "button";
        doneButton.className = "done-btn";
        doneButton.textContent = task.done ? "Batalkan" : "Tandai selesai";
        doneButton.addEventListener("click", function () {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Hapus";
        deleteButton.setAttribute("aria-label", "Hapus tugas: " + task.text);
        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        actionCell.append(doneButton, deleteButton);
        row.append(taskCell, dateCell, statusCell, actionCell);
        todoList.appendChild(row);
    });
}

// Event listener
form.addEventListener("submit", addTask);
taskInput.addEventListener("input", hideError);
filterButton.addEventListener("click", render);
filterInput.addEventListener("input", render);
clearButton.addEventListener("click", clearAllTasks);

// Tampilkan data awal (dari localStorage)
render();

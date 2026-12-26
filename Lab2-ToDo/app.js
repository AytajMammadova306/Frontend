const taskList = document.querySelector("#taskList");

const totalTasks = document.querySelector("#totalTasks");
const completedTasks = document.querySelector("#completedTasks");
const pendingTasks = document.querySelector("#pendingTasks");

const searchInput = document.querySelector("#searchInput");
const userFilter = document.querySelector("#userFilter");
const statusFilter = document.querySelector("#statusFilter");

const resetBtn = document.querySelector("#resetBtn");

const loading = document.querySelector("#loading");
const error = document.querySelector("#error");
const noTasks = document.querySelector("#noTasks");

const modal = document.querySelector("#modal");
const modalTitle = document.querySelector("#modalTitle");
const taskForm = document.querySelector("#taskForm");
const taskTitle = document.querySelector("#taskTitle");
const taskUser = document.querySelector("#taskUser");

const addTaskBtn = document.querySelector("#addTaskBtn");
const cancelBtn = document.querySelector("#cancelBtn");

const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const pageInfo = document.querySelector("#pageInfo");

const progressBar = document.querySelector("#progressBar");
const progressText = document.querySelector("#progressText");

const themeBtn = document.querySelector("#themeBtn");
const deleteCompletedBtn =
    document.querySelector("#deleteCompletedBtn");

const toast = document.querySelector("#toast");


let tasks = [];
let users = [];

let currentPage = 1;
const tasksPerPage = 10;

let editingTaskId = null;


async function fetchData() {

    loading.classList.remove("hidden");
    error.textContent = "";

    try {

        const savedTasks = localStorage.getItem("tasks");

        if (savedTasks) {

            tasks = JSON.parse(savedTasks);

            const response = await fetch(
                "https://jsonplaceholder.typicode.com/users"
            );

            if (!response.ok) {
                throw new Error("Failed to load users");
            }

            users = await response.json();

        } else {

            const [tasksResponse, usersResponse] =
                await Promise.all([
                    fetch("https://jsonplaceholder.typicode.com/todos"),
                    fetch("https://jsonplaceholder.typicode.com/users")
                ]);

            if (!tasksResponse.ok || !usersResponse.ok) {
                throw new Error("API request failed");
            }

            tasks = await tasksResponse.json();
            users = await usersResponse.json();

            saveTasks();
        }

        populateUsers();

        updateStatistics();
        renderTasks();

    } catch (err) {

        console.log(err);
        error.textContent = "Something went wrong: " + err.message;

    } finally {

        loading.classList.add("hidden");

    }
}


function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}


function getUserName(userId) {

    const user = users.find(function(u) {
        return u.id === userId;
    });

    return user ? user.name : "Unknown User";

}


function populateUsers() {

    userFilter.innerHTML = '<option value="all">All Users</option>';

    taskUser.innerHTML = '<option value="">Select a user</option>';

    users.forEach(function(user) {

        const filterOption = document.createElement("option");

        filterOption.value = user.id;
        filterOption.textContent = user.name;

        userFilter.append(filterOption);


        const modalOption = document.createElement("option");

        modalOption.value = user.id;
        modalOption.textContent = user.name;

        taskUser.append(modalOption);

    });

}


// ================================
// 7. RENDER TASKS
// ================================

function renderTasks() {

    taskList.innerHTML = "";

    // Apply all filters
    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchInput.value.toLowerCase());

        const matchesUser =
            userFilter.value === "all" ||
            task.userId === Number(userFilter.value);

        const matchesStatus =
            statusFilter.value === "all" ||
            (statusFilter.value === "completed" && task.completed) ||
            (statusFilter.value === "pending" && !task.completed);

        return matchesSearch && matchesUser && matchesStatus;

    });


    if (filteredTasks.length === 0) {

        noTasks.classList.remove("hidden");
        updatePagination(0);
        return;

    }

    noTasks.classList.add("hidden");


    const start = (currentPage - 1) * tasksPerPage;
    const end = start + tasksPerPage;

    const paginatedTasks = filteredTasks.slice(start, end);


    paginatedTasks.forEach(function(task) {

        const card = document.createElement("div");
        card.classList.add("task-card");

        const info = document.createElement("div");
        info.classList.add("task-info");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {

            task.completed = checkbox.checked;

            saveTasks();
            updateStatistics();
            renderTasks();

            showToast("Task status updated!");

        });


        const details = document.createElement("div");
        details.classList.add("task-details");

        if (task.completed) {
            details.classList.add("completed");
        }

        const title = document.createElement("h3");
        title.textContent = task.title;

        const username = document.createElement("p");
        username.textContent = "User: " + getUserName(task.userId);

        details.append(title, username);


        const status = document.createElement("span");
        status.classList.add("status");

        if (task.completed) {

            status.textContent = "Completed";
            status.classList.add("completed");

        } else {

            status.textContent = "Pending";
            status.classList.add("pending");

        }


        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");

        editBtn.addEventListener("click", function() {
            openEditModal(task.id);
        });


        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", function() {
            deleteTask(task.id);
        });


        const actions = document.createElement("div");
        actions.classList.add("task-actions");

        actions.append(editBtn, deleteBtn);

        info.append(checkbox, details);

        card.append(info, status, actions);

        taskList.append(card);

    });


    updatePagination(filteredTasks.length);

}


function updatePagination(total) {

    const totalPages = Math.ceil(total / tasksPerPage);

    pageInfo.textContent =
        "Page " + (totalPages === 0 ? 0 : currentPage) +
        " of " + totalPages;

    prevBtn.disabled = currentPage <= 1;

    nextBtn.disabled =
        totalPages === 0 || currentPage >= totalPages;

}


function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed === true;
    }).length;

    const pending = tasks.filter(function(task) {
        return task.completed === false;
    }).length;


    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;


    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressBar.style.width = percentage + "%";

    progressText.textContent = percentage + "% completed";

}


function openAddModal() {

    editingTaskId = null;

    modalTitle.textContent = "Add New Task";

    taskForm.reset();

    modal.classList.remove("hidden");

}

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    const userId = Number(taskUser.value);


    if (title.length < 3) {

        alert("Task title must have at least 3 characters!");

        return;

    }

    if (!userId) {

        alert("Please select a user!");

        return;

    }


    if (editingTaskId !== null) {

        const task = tasks.find(function(t) {
            return t.id === editingTaskId;
        });

        if (task) {

            task.title = title;
            task.userId = userId;

            showToast("Task updated!");

        }

    } else {

        const newTask = {

            userId: userId,

            id: Date.now(),

            title: title,

            completed: false

        };

        tasks.unshift(newTask);

        showToast("New task added!");

    }


    saveTasks();

    updateStatistics();

    currentPage = 1;

    renderTasks();

    modal.classList.add("hidden");

});

cancelBtn.addEventListener("click", function() {

    modal.classList.add("hidden");

});


addTaskBtn.addEventListener("click", openAddModal);

function openEditModal(id) {

    const task = tasks.find(function(t) {
        return t.id === id;
    });

    if (!task) return;

    editingTaskId = id;

    modalTitle.textContent = "Edit Task";

    taskTitle.value = task.title;

    taskUser.value = task.userId;

    modal.classList.remove("hidden");

}


function deleteTask(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(function(task) {

        return task.id !== id;

    });

    saveTasks();

    updateStatistics();

    renderTasks();

    showToast("Task deleted!");

}


searchInput.addEventListener("input", function() {

    currentPage = 1;

    renderTasks();

});


userFilter.addEventListener("change", function() {

    currentPage = 1;

    renderTasks();

});


statusFilter.addEventListener("change", function() {

    currentPage = 1;

    renderTasks();

});

resetBtn.addEventListener("click", function() {

    searchInput.value = "";

    userFilter.value = "all";

    statusFilter.value = "all";

    currentPage = 1;

    renderTasks();

});

prevBtn.addEventListener("click", function() {

    if (currentPage > 1) {

        currentPage--;

        renderTasks();

    }

});


nextBtn.addEventListener("click", function() {

    currentPage++;

    renderTasks();

});


deleteCompletedBtn.addEventListener("click", function() {

    const confirmed = confirm(
        "Delete all completed tasks?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(function(task) {

        return task.completed === false;

    });

    saveTasks();

    currentPage = 1;

    updateStatistics();

    renderTasks();

    showToast("Completed tasks deleted!");

});


themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️ Light Mode";

    } else {

        themeBtn.textContent = "🌙 Dark Mode";

    }

});


function showToast(message) {

    toast.textContent = message;

    toast.style.display = "block";

    setTimeout(function() {

        toast.style.display = "none";

    }, 2500);

}

fetchData();

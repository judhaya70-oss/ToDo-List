const taskInput = document.getElementById("taskInput");
const descriptionInput = document.getElementById("descriptionInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");

let tasks = JSON.parse(localStorage.getItem("studySprintTasks")) || [];

// Display current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Save tasks
function saveTasks() {
    localStorage.setItem("studySprintTasks", JSON.stringify(tasks));
}

// Add new task
function addTask() {
    const title = taskInput.value.trim();

    if (!title) {
        alert("Please enter a task title!");
        taskInput.focus();
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        description: descriptionInput.value.trim(),
        category: categoryInput.value,
        priority: priorityInput.value,
        dueDate: dateInput.value,
        completed: false
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();

    taskInput.value = "";
    descriptionInput.value = "";
    categoryInput.value = "College";
    priorityInput.value = "Medium";
    dateInput.value = "";
}

addTaskBtn.addEventListener("click", addTask);

// Create task elements safely
function renderTasks() {
    taskList.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const filter = filterInput.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.description.toLowerCase().includes(search);

        const matchesFilter =
            filter === "All" ||
            (filter === "Completed" && task.completed) ||
            (filter === "Pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No matching tasks. Add something new! ✨</p>';
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = `task-card ${task.completed ? "completed" : ""}`;

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.className = "task-description";
        description.textContent = task.description || "No description added";

        const tags = document.createElement("div");
        tags.className = "task-tags";

        const category = document.createElement("span");
        category.className = "category-tag";
        category.textContent = task.category;

        const priority = document.createElement("span");
        priority.className = `priority-tag ${task.priority.toLowerCase()}`;
        priority.textContent = task.priority + " Priority";

        tags.append(category, priority);

        const dueDate = document.createElement("small");
        dueDate.className = "due-date";
        dueDate.textContent = task.dueDate
            ? "Due: " + task.dueDate
            : "No due date";

        details.append(title, description, tags, dueDate);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed ? "Undo" : "✓ Done";
        completeBtn.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.append(completeBtn, editBtn, deleteBtn);
        card.append(details, actions);
        taskList.appendChild(card);
    });

    updateStats();
}

// Edit task
function editTask(id) {
    const task = tasks.find(item => item.id === id);

    const newTitle = prompt("Edit task title:", task.title);

    if (newTitle === null) return;

    if (!newTitle.trim()) {
        alert("Task title cannot be empty!");
        return;
    }

    task.title = newTitle.trim();

    const newDescription = prompt(
        "Edit description:", task.description
    );

    if (newDescription !== null) {
        task.description = newDescription.trim();
    }

    saveTasks();
    renderTasks();
}

// Delete task
function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
}

// Update dashboard statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressText").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

// Search and filter
searchInput.addEventListener("input", renderTasks);
filterInput.addEventListener("change", renderTasks);

// Show saved tasks when page opens
renderTasks();
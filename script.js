const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const pendingList = document.getElementById("pendingList");
const completedList = document.getElementById("completedList");
let chart;

// Load tasks from localStorage (or empty)
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Remove tasks older than 24 hours on load
tasks = tasks.filter((t) => Date.now() - t.createdAt < 24 * 60 * 60 * 1000);
saveTasks();
renderTasks();
updateChart();

// Add new task
addBtn.addEventListener("click", () => {
  const text = taskInput.value.trim();
  if (!text) return alert("Please enter a task!");

  const task = {
    id: Date.now(),
    text,
    completed: false,
    createdAt: Date.now(),
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  updateChart();

  // Delete after 24 hours
  setTimeout(() => autoDelete(task.id), 24 * 60 * 60 * 1000);

  taskInput.value = "";
});

function renderTasks() {
  pendingList.innerHTML = "";
  completedList.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = task.text;
    li.appendChild(text);

    if (!task.completed) {
      const completeBtn = document.createElement("button");
      completeBtn.textContent = "✅";
      completeBtn.classList.add("completeBtn");
      completeBtn.onclick = () => completeTask(task.id);

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "❌";
      deleteBtn.classList.add("deleteBtn");
      deleteBtn.onclick = () => deleteTask(task.id);

      li.appendChild(completeBtn);
      li.appendChild(deleteBtn);
      pendingList.appendChild(li);
    } else {
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "🗑️";
      deleteBtn.classList.add("deleteBtn");
      deleteBtn.onclick = () => deleteTask(task.id);

      li.appendChild(deleteBtn);
      completedList.appendChild(li);
    }
  });
}

function completeTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.completed = true;
  saveTasks();
  renderTasks();
  updateChart();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
  updateChart();
}

function autoDelete(id) {
  // Only delete if still exists & not completed
  const task = tasks.find((t) => t.id === id);
  if (task && !task.completed) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
    updateChart();
  }
}

// Save to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Update chart
function updateChart() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  const ctx = document.getElementById("taskChart").getContext("2d");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Completed", "Pending"],
      datasets: [
        {
          data: [completed, pending],
          backgroundColor: ["#4caf50", "#f57c00"],
        },
      ],
    },
    options: {
      plugins: {
        legend: { position: "bottom", labels: { color: "#fff" } },
      },
    },
  });
}
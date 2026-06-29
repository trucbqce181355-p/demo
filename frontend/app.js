
const API_BASE = "http://localhost:3000";

const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const titleInput = document.getElementById("titleInput");
const messageEl = document.getElementById("message");

function setMessage(msg) {
  messageEl.textContent = msg || "";
}

async function fetchTasks() {
  try {
    setMessage("Loading...");
    const res = await fetch(`${API_BASE}/api/tasks`);
    const data = await res.json();
    renderTasks(data);
    setMessage("");
  } catch (error) {
    console.error(error);
    setMessage("Không thể tải danh sách task.");
  }
}

function renderTasks(tasks) {
  taskList.innerHTML = "";
  
  if (tasks.length === 0) {
    taskList.innerHTML = "<li class='task'>Không có công việc nào cần làm.</li>";
    return;
  }

  for (const t of tasks) {
    const li = document.createElement("li");
    li.className = `task ${t.completed ? "done" : ""}`;

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = t.title;

    const btnToggle = document.createElement("button");
    btnToggle.textContent = t.completed ? "Undo" : "Done";
    btnToggle.onclick = async () => {
      try {
        await fetch(`${API_BASE}/api/tasks/${t._id}/toggle`, { method: "PATCH" });
        fetchTasks();
      } catch (err) {
        alert("Lỗi cập nhật trạng thái!");
      }
    };

    const btnDelete = document.createElement("button");
    btnDelete.textContent = "Delete";
    btnDelete.style.color = "red";
    btnDelete.onclick = async () => {
      if (confirm("Bạn có chắc chắn muốn xoá?")) {
        try {
          await fetch(`${API_BASE}/api/tasks/${t._id}`, { method: "DELETE" });
          fetchTasks();
        } catch (err) {
          alert("Lỗi khi xoá task!");
        }
      }
    };

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "actions";
    actionsDiv.appendChild(btnToggle);
    actionsDiv.appendChild(btnDelete);

    li.appendChild(title);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
  }
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return setMessage("Vui lòng nhập tiêu đề!");

  try {
    const res = await fetch(`${API_BASE}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });
    
    if (res.ok) {
      titleInput.value = "";
      fetchTasks();
    } else {
      setMessage("Có lỗi xảy ra khi thêm task.");
    }
  } catch (err) {
    setMessage("Lỗi kết nối Server.");
  }
});

// Chạy khởi tạo danh sách ban đầu
fetchTasks();
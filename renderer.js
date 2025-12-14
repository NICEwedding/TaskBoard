window.addEventListener("DOMContentLoaded", () => {

  const addBtn = document.getElementById("addTask");
  let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

  tasks.forEach(t => createCard(t));

  addBtn.onclick = () => showInputForm();

  function showInputForm() {
    const overlay = document.createElement("div");
    overlay.style = `
      position: fixed; inset: 0; background: #0008;
      display:flex; align-items:center; justify-content:center;
      z-index: 99999;
    `;

    const box = document.createElement("div");
    box.style = `
      background:#fff; padding:20px; border-radius:12px;
      width:340px; font-size:15px;
      box-shadow:0 5px 20px rgba(0,0,0,0.2);
    `;

    box.innerHTML = `
      <h3 style="margin-top:0">Thêm công việc</h3>

      <label>Tên dâu rể</label><br>
      <input id="f_name" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Loại gói & Mức độ</label><br>

      <div style="display:flex; gap:10px; margin-bottom:12px;">
        
        <!-- LOẠI GÓI -->
        <div style="flex:1; position:relative;">
          <button id="f_packBtn"
            style="width:100%; padding:8px; border-radius:6px; border:1px solid #ccc; cursor:pointer;">
            Chọn loại gói ▼
          </button>

          <div id="packMenu"
            style="display:none; position:absolute; left:0; top:40px;
            background:#fff; border:1px solid #ccc; border-radius:6px;
            width:100%; z-index:999999;">
            <div class="menu-item" data-v="Gói ảnh phóng">📷 Gói ảnh phóng</div>
            <div class="menu-item" data-v="Gói ảnh khung">🖼️ Gói ảnh khung</div>
            <div class="menu-item" data-v="Gói album">📚 Gói album</div>
          </div>
        </div>

        <!-- MỨC ĐỘ -->
        <div style="flex:1; position:relative;">
          <button id="f_levelBtn"
            style="width:100%; padding:8px; border-radius:6px; border:1px solid #ccc; cursor:pointer;">
            Mức độ ▼
          </button>

          <div id="levelMenu"
            style="display:none; position:absolute; left:0; top:40px;
            background:#fff; border:1px solid #ccc; border-radius:6px;
            width:100%; z-index:999999;">
            <div class="menu-item" data-v="Bình thường" data-color="#20bf6b">🟩 Bình thường</div>
            <div class="menu-item" data-v="Gấp" data-color="#fed330">🟨 Gấp</div>
            <div class="menu-item" data-v="Siêu gấp" data-color="#eb3b5a">🟥 Siêu gấp</div>
          </div>
        </div>

      </div>

      <label>Ghi chú</label><br>
      <textarea id="f_note" style="width:100%; height:80px; margin-bottom:12px; padding:6px"></textarea>

      <label>Ngày nhận</label><br>
      <input id="f_receive" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Ngày trả</label><br>
      <input id="f_ret" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Thư mục ảnh</label><br>
      <input id="f_path" style="width:100%;margin-bottom:12px;padding:6px">

      <button id="f_ok" style="padding:8px 14px;">OK</button>
      <button id="f_cancel" style="padding:8px 14px; margin-left:10px;">Hủy</button>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // LOẠI GÓI
    const packBtn = box.querySelector("#f_packBtn");
    const packMenu = box.querySelector("#packMenu");
    let selectedPack = "";

    packBtn.onclick = () => {
      packMenu.style.display = packMenu.style.display === "block" ? "none" : "block";
    };

    [...packMenu.querySelectorAll(".menu-item")].forEach(m => {
      m.style = "padding:8px; cursor:pointer;";
      m.onmouseover = () => m.style.background = "#eee";
      m.onmouseout  = () => m.style.background = "#fff";

      m.onclick = () => {
        selectedPack = m.dataset.v;
        packBtn.innerHTML = selectedPack + " ▼";
        packMenu.style.display = "none";
      };
    });

    // MỨC ĐỘ
    const levelBtn = box.querySelector("#f_levelBtn");
    const levelMenu = box.querySelector("#levelMenu");
    let selectedLevel = "";

    levelBtn.onclick = () => {
      levelMenu.style.display = levelMenu.style.display === "block" ? "none" : "block";
    };

    [...levelMenu.querySelectorAll(".menu-item")].forEach(m => {
      m.style = "padding:8px; cursor:pointer;";
      m.onmouseover = () => m.style.background = "#eee";
      m.onmouseout  = () => m.style.background = "#fff";

      m.onclick = () => {
        selectedLevel = m.dataset.v;
        levelBtn.innerHTML = selectedLevel + " ▼";
        levelBtn.style.color = m.dataset.color;
        levelMenu.style.display = "none";
      };
    });

    // HỦY
    box.querySelector("#f_cancel").onclick = () => overlay.remove();

    // OK → LƯU CÔNG VIỆC
    box.querySelector("#f_ok").onclick = () => {
      const name = box.querySelector("#f_name").value.trim();
      if (!name) return alert("Nhập tên dâu rể!");

      const task = {
        id: Date.now(),
        name,
        pack: selectedPack,
        level: selectedLevel,
        note: box.querySelector("#f_note").value,
        receive: box.querySelector("#f_receive").value,
        ret: box.querySelector("#f_ret").value,
        path: box.querySelector("#f_path").value,
        col: "todo"
      };

      tasks.push(task);
      save();
      createCard(task);
      overlay.remove();
    };
  }

  // ============================================================
  // 🟩 THÊM HÀM CHỈNH SỬA
  // ============================================================
  function showEditForm(task, cardElement) {
    const overlay = document.createElement("div");
    overlay.style = `
      position: fixed; inset: 0; background:#0008;
      display:flex; align-items:center; justify-content:center;
      z-index:999999;
    `;

    const box = document.createElement("div");
    box.style = `
      background:#fff; padding:20px; width:340px;
      border-radius:12px; box-shadow:0 5px 20px rgba(0,0,0,0.2);
    `;

    box.innerHTML = `
      <h3>Chỉnh sửa công việc</h3>

      <label>Tên dâu rể</label><br>
      <input id="e_name" value="${task.name}" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Loại gói</label><br>
      <input id="e_pack" value="${task.pack}" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Mức độ</label><br>
      <input id="e_level" value="${task.level}" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Ghi chú</label><br>
      <textarea id="e_note" style="width:100%; height:80px; margin-bottom:12px; padding:6px">${task.note}</textarea>

      <label>Ngày nhận</label><br>
      <input id="e_receive" value="${task.receive}" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Ngày trả</label><br>
      <input id="e_ret" value="${task.ret}" style="width:100%;margin-bottom:12px;padding:6px">

      <label>Thư mục ảnh</label><br>
      <input id="e_path" value="${task.path}" style="width:100%;margin-bottom:12px;padding:6px">

      <button id="e_ok" style="padding:8px 14px;">Lưu</button>
      <button id="e_cancel" style="padding:8px 14px; margin-left:10px;">Hủy</button>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // HỦY
    box.querySelector("#e_cancel").onclick = () => overlay.remove();

    // LƯU THAY ĐỔI
    box.querySelector("#e_ok").onclick = () => {
      task.name = box.querySelector("#e_name").value;
      task.pack = box.querySelector("#e_pack").value;
      task.level = box.querySelector("#e_level").value;
      task.note = box.querySelector("#e_note").value;
      task.receive = box.querySelector("#e_receive").value;
      task.ret = box.querySelector("#e_ret").value;
      task.path = box.querySelector("#e_path").value;

      save();

      // cập nhật UI
      cardElement.innerHTML = `
        <b>${task.name}</b><br>
        <small>${task.pack}</small><br>
        <small>${task.level}</small><br>
        <small>${task.note}</small><br>
        Nhận: ${task.receive}<br>
        Trả: ${task.ret}<br>
        <button class="xem">Xem</button>
        <button class="edit">Sửa</button>
        <button class="del">Xóa</button>
      `;

      cardElement.querySelector(".xem").onclick = () => window.electronAPI.openFolder(task.path);
      cardElement.querySelector(".edit").onclick = () => showEditForm(task, cardElement);
      cardElement.querySelector(".del").onclick = () => {
        cardElement.remove();
        tasks = tasks.filter(x => x.id !== task.id);
        save();
      };

      overlay.remove();
    };
  }

  // ============================================================
  // TẠO CARD TRÊN BOARD (CÓ THÊM NÚT SỬA)
  // ============================================================
function createCard(t) {
  const col = document.querySelector(`[data-col="${t.col}"]`);
  const div = document.createElement("div");
  div.className = "card";
  div.draggable = true;
  div.dataset.id = t.id;

  const levelColor =
    t.level === "Bình thường" ? "#3498db" :
    t.level === "Gấp" ? "#fed330" :
    t.level === "Siêu gấp" ? "#eb3b5a" :
    "#999";

  div.innerHTML = `
    <span style="font-size:20px; font-weight:700;">${t.name}</span><br>
    <small>${t.pack}</small><br>

    <span style="
      display:inline-block;
      padding:3px 8px;
      border-radius:6px;
      background:${levelColor};
      color:white;
      font-size:12px;
      font-weight:600;
      margin:4px 0;
    ">${t.level || ""}</span><br>

    <small>${t.note || ""}</small><br>
    Nhận: ${t.receive}<br>
    Trả: ${t.ret}<br>

    <button class="xem">Xem</button>
    <button class="edit">Sửa</button>
    <button class="del">Xóa</button>
  `;

  div.querySelector(".xem").onclick = () => {
    if (!t.path) return alert("Chưa có đường dẫn.");
    window.electronAPI.openFolder(t.path);
  };

  div.querySelector(".edit").onclick = () => showEditForm(t, div);

  div.querySelector(".del").onclick = () => {
    div.remove();
    tasks = tasks.filter(x => x.id !== t.id);
    save();
  };

  div.ondragstart = e => e.dataTransfer.setData("id", t.id);
  col.appendChild(div);
}


  document.querySelectorAll(".column").forEach(col => {
    col.ondragover = e => e.preventDefault();

    col.ondrop = e => {
      const id = e.dataTransfer.getData("id");
      const task = tasks.find(x => x.id == id);

      task.col = col.dataset.col;
      save();

      col.appendChild(document.querySelector(`[data-id="${id}"]`));
    };
  });

  function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

});

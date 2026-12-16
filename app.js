const STORAGE_KEYS = {
  notes: "afg_notes_v1",
  memories: "afg_memories_v1",
  clothes: "afg_clothes_v1",
  outfits: "afg_outfits_v1"
};

let selectedNoteColor = "#fff0f3";
let tempMemoryPhoto = "";
let tempClothPhoto = "";
let currentOutfit = { top: null, bottom: null, shoes: null };

function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fileToDataUrl(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Навигация по нижним вкладкам
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Подвкладки гардероба
document.querySelectorAll(".sub-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sub-tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".sub-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.sub).classList.add("active");
    renderWardrobePicker();
  });
});

// --- 1. ЗАМЕТКИ ---
document.querySelectorAll(".color-dot").forEach((dot) => {
  dot.addEventListener("click", () => {
    document.querySelectorAll(".color-dot").forEach((d) => d.classList.remove("active"));
    dot.classList.add("active");
    selectedNoteColor = dot.dataset.color;
  });
});

document.getElementById("save-note-btn").addEventListener("click", () => {
  const title = document.getElementById("note-title").value.trim();
  const text = document.getElementById("note-text").value.trim();
  if (!title && !text) return;

  const notes = loadData(STORAGE_KEYS.notes);
  notes.unshift({
    id: Date.now(),
    title,
    text,
    color: selectedNoteColor
  });
  saveData(STORAGE_KEYS.notes, notes);

  document.getElementById("note-title").value = "";
  document.getElementById("note-text").value = "";
  renderNotes();
});

function deleteNote(id) {
  const notes = loadData(STORAGE_KEYS.notes).filter((n) => n.id !== id);
  saveData(STORAGE_KEYS.notes, notes);
  renderNotes();
}

function renderNotes() {
  const notes = loadData(STORAGE_KEYS.notes);
  const list = document.getElementById("notes-list");
  if (!notes.length) {
    list.innerHTML = `<div class="card"><p>Пока заметок нет — напиши первую ✨</p></div>`;
    return;
  }
  list.innerHTML = notes
    .map(
      (n) => `
      <div class="note-card" style="background:${n.color}">
        ${n.title ? `<h3>${escapeHtml(n.title)}</h3>` : ""}
        <p>${escapeHtml(n.text).replaceAll("\n", "<br>")}</p>
        <button class="del-btn" onclick="deleteNote(${n.id})">Удалить</button>
      </div>
    `
    )
    .join("");
}

// --- 2. ВОСПОМИНАНИЯ ---
document.getElementById("memory-photo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempMemoryPhoto = await fileToDataUrl(file);
  const preview = document.getElementById("memory-preview");
  preview.src = tempMemoryPhoto;
  preview.classList.remove("hidden");
});

document.getElementById("save-memory-btn").addEventListener("click", () => {
  const date = document.getElementById("memory-date").value;
  const caption = document.getElementById("memory-caption").value.trim();
  if (!tempMemoryPhoto && !caption) return;

  const memories = loadData(STORAGE_KEYS.memories);
  memories.unshift({
    id: Date.now(),
    photo: tempMemoryPhoto,
    date,
    caption
  });
  saveData(STORAGE_KEYS.memories, memories);

  tempMemoryPhoto = "";
  document.getElementById("memory-photo").value = "";
  document.getElementById("memory-preview").classList.add("hidden");
  document.getElementById("memory-caption").value = "";
  renderMemories();
});

function deleteMemory(id) {
  const memories = loadData(STORAGE_KEYS.memories).filter((m) => m.id !== id);
  saveData(STORAGE_KEYS.memories, memories);
  renderMemories();
}

function renderMemories() {
  const memories = loadData(STORAGE_KEYS.memories);
  const list = document.getElementById("memories-list");
  if (!memories.length) {
    list.innerHTML = `<div class="card"><p>Альбом пока пуст — сохрани красивый момент 📸</p></div>`;
    return;
  }
  list.innerHTML = memories
    .map(
      (m) => `
      <div class="memory-card">
        ${m.photo ? `<img src="${m.photo}" alt="Воспоминание" />` : ""}
        ${m.date ? `<small>${escapeHtml(m.date)}</small>` : ""}
        ${m.caption ? `<p>${escapeHtml(m.caption)}</p>` : ""}
        <button class="del-btn" onclick="deleteMemory(${m.id})">Удалить</button>
      </div>
    `
    )
    .join("");
}

// --- 3. ГАРДЕРОБ И ОБРАЗЫ ---
document.getElementById("cloth-photo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempClothPhoto = await fileToDataUrl(file);
  const preview = document.getElementById("cloth-preview");
  preview.src = tempClothPhoto;
  preview.classList.remove("hidden");
});

document.getElementById("save-cloth-btn").addEventListener("click", () => {
  const category = document.getElementById("cloth-category").value;
  const title = document.getElementById("cloth-title").value.trim() || "Вещь";
  if (!tempClothPhoto) return;

  const clothes = loadData(STORAGE_KEYS.clothes);
  clothes.unshift({
    id: Date.now(),
    category,
    title,
    photo: tempClothPhoto
  });
  saveData(STORAGE_KEYS.clothes, clothes);

  tempClothPhoto = "";
  document.getElementById("cloth-photo").value = "";
  document.getElementById("cloth-preview").classList.add("hidden");
  document.getElementById("cloth-title").value = "";
  renderWardrobe();
  renderWardrobePicker();
});

function deleteCloth(id) {
  const clothes = loadData(STORAGE_KEYS.clothes).filter((c) => c.id !== id);
  saveData(STORAGE_KEYS.clothes, clothes);
  renderWardrobe();
  renderWardrobePicker();
}

const categoryLabels = {
  top: "Верх",
  bottom: "Низ / Платье",
  shoes: "Обувь / Аксессуары"
};

function renderWardrobe() {
  const clothes = loadData(STORAGE_KEYS.clothes);
  const list = document.getElementById("wardrobe-list");
  if (!clothes.length) {
    list.innerHTML = `<div class="card"><p>Добавь первую вещь — фото сохранится на устройстве 👗</p></div>`;
    return;
  }
  list.innerHTML = clothes
    .map(
      (c) => `
      <div class="cloth-card">
        <img src="${c.photo}" alt="${escapeHtml(c.title)}" />
        <strong>${escapeHtml(c.title)}</strong>
        <div><small>${categoryLabels[c.category] || ""}</small></div>
        <button class="del-btn" onclick="deleteCloth(${c.id})">Удалить</button>
      </div>
    `
    )
    .join("");
}

function renderWardrobePicker() {
  const clothes = loadData(STORAGE_KEYS.clothes);
  const picker = document.getElementById("wardrobe-picker");
  if (!clothes.length) {
    picker.innerHTML = `<p>Сначала добавь вещи во вкладке «Мои вещи».</p>`;
    return;
  }
  picker.innerHTML = clothes
    .map(
      (c) => `
      <div class="mini-item" onclick="pickCloth(${c.id})">
        <img src="${c.photo}" alt="${escapeHtml(c.title)}" />
        <small>${escapeHtml(c.title)}</small>
      </div>
    `
    )
    .join("");
}

function pickCloth(id) {
  const item = loadData(STORAGE_KEYS.clothes).find((c) => c.id === id);
  if (!item) return;
  currentOutfit[item.category] = item;
  renderOutfitSlots();
}

function renderOutfitSlots() {
  ["top", "bottom", "shoes"].forEach((cat) => {
    const box = document.getElementById(`selected-${cat}`);
    const item = currentOutfit[cat];
    if (!item) {
      box.innerHTML = "Выбери вещь ниже";
      return;
    }
    box.innerHTML = `<img src="${item.photo}" alt="${escapeHtml(item.title)}" /><span>${escapeHtml(item.title)}</span>`;
  });
}

document.getElementById("save-outfit-btn").addEventListener("click", () => {
  const name = document.getElementById("outfit-name").value.trim() || "Мой образ";
  if (!currentOutfit.top && !currentOutfit.bottom && !currentOutfit.shoes) return;

  const outfits = loadData(STORAGE_KEYS.outfits);
  outfits.unshift({
    id: Date.now(),
    name,
    items: { ...currentOutfit }
  });
  saveData(STORAGE_KEYS.outfits, outfits);

  document.getElementById("outfit-name").value = "";
  currentOutfit = { top: null, bottom: null, shoes: null };
  renderOutfitSlots();
  renderOutfits();
});

function deleteOutfit(id) {
  const outfits = loadData(STORAGE_KEYS.outfits).filter((o) => o.id !== id);
  saveData(STORAGE_KEYS.outfits, outfits);
  renderOutfits();
}

function renderOutfits() {
  const outfits = loadData(STORAGE_KEYS.outfits);
  const list = document.getElementById("saved-outfits-list");
  if (!outfits.length) {
    list.innerHTML = `<div class="card"><p>Сохранённых образов пока нет ✨</p></div>`;
    return;
  }
  list.innerHTML = outfits
    .map((o) => {
      const thumbs = ["top", "bottom", "shoes"]
        .map((k) => o.items[k])
        .filter(Boolean)
        .map((it) => `<img src="${it.photo}" alt="${escapeHtml(it.title)}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;" />`)
        .join("");
      return `
        <div class="outfit-card">
          <strong>${escapeHtml(o.name)}</strong>
          <div style="display:flex;gap:8px;margin-top:8px;">${thumbs}</div>
          <button class="del-btn" onclick="deleteOutfit(${o.id})">Удалить</button>
        </div>
      `;
    })
    .join("");
}

// Первый запуск
renderNotes();
renderMemories();
renderWardrobe();
renderWardrobePicker();
renderOutfitSlots();
renderOutfits();

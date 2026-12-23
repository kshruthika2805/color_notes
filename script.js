let notes = [];
try {
  const storedNotes = JSON.parse(localStorage.getItem("colorNotes"));
  notes = Array.isArray(storedNotes) ? storedNotes : [];
} catch (_) {
  notes = [];
}

let selectedColor = "#ffb3ba";
let editingId = null;

function saveToStorage() {
  localStorage.setItem("colorNotes", JSON.stringify(notes));
}

function selectColor(color, button) {
  selectedColor = color;
  document.querySelectorAll("#noteColors button").forEach(btn => btn.classList.remove("selected"));
  if (button) button.classList.add("selected");
}

function changeBackground(color, button) {
  document.body.style.backgroundColor = color;
  document.body.classList.toggle("dark-bg", color === "#222831" || color === "#1e293b");
  localStorage.setItem("colorNotesBackground", color);

  document.querySelectorAll("#backgroundColors button").forEach(btn => btn.classList.remove("selected"));
  if (button) button.classList.add("selected");
  else {
    const matching = [...document.querySelectorAll("#backgroundColors button")]
      .find(btn => btn.style.backgroundColor === hexToRgb(color));
    if (matching) matching.classList.add("selected");
  }
}

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  const num = parseInt(value, 16);
  return `rgb(${num >> 16}, ${(num >> 8) & 255}, ${num & 255})`;
}

function openSettings() {
  document.getElementById("homePage").hidden = true;
  document.getElementById("settingsPage").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeSettings() {
  document.getElementById("settingsPage").hidden = true;
  document.getElementById("homePage").hidden = false;
}

function saveNote() {
  const title = document.getElementById("noteTitle").value.trim();
  const content = document.getElementById("noteContent").value.trim();

  if (!title || !content) {
    alert("Please enter both a title and note content.");
    return;
  }

  if (editingId !== null) {
    const note = notes.find(item => item.id === editingId);
    if (note) {
      note.title = title;
      note.content = content;
      note.color = selectedColor;
      note.updatedAt = new Date().toLocaleString();
    }
    editingId = null;
  } else {
    notes.unshift({
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
      title,
      content,
      color: selectedColor,
      pinned: false,
      date: new Date().toLocaleString()
    });
  }

  saveToStorage();
  resetEditor();
  displayNotes();
}

function displayNotes() {
  const container = document.getElementById("notesContainer");
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  container.replaceChildren();

  const filtered = notes
    .filter(note => note.title.toLowerCase().includes(search) || note.content.toLowerCase().includes(search))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  document.getElementById("noteCount").textContent = `${filtered.length} ${filtered.length === 1 ? "Note" : "Notes"}`;

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = search ? "No matching notes found." : "No notes yet. Create your first note above!";
    container.appendChild(empty);
    return;
  }

  filtered.forEach(note => {
    const card = document.createElement("article");
    card.className = "note-card";
    card.style.backgroundColor = note.color || "#ffffba";

    const top = document.createElement("div");
    top.className = "note-card-top";

    const heading = document.createElement("h5");
    heading.textContent = note.title;

    const pin = document.createElement("button");
    pin.className = "pin-btn";
    pin.type = "button";
    pin.textContent = note.pinned ? "📌" : "📍";
    pin.title = note.pinned ? "Unpin note" : "Pin note";
    pin.setAttribute("aria-label", pin.title);
    pin.onclick = () => togglePin(note.id);
    top.append(heading, pin);

    const body = document.createElement("p");
    body.textContent = note.content;

    const date = document.createElement("div");
    date.className = "note-date";
    date.textContent = note.updatedAt ? `Updated: ${note.updatedAt}` : note.date;

    const actions = document.createElement("div");
    actions.className = "note-actions";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "✏️ Edit";
    edit.onclick = () => editNote(note.id);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "🗑️ Delete";
    remove.onclick = () => deleteNote(note.id);

    actions.append(edit, remove);
    card.append(top, body, date, actions);
    container.appendChild(card);
  });
}

function editNote(id) {
  const note = notes.find(item => item.id === id);
  if (!note) return;

  document.getElementById("noteTitle").value = note.title;
  document.getElementById("noteContent").value = note.content;
  selectedColor = note.color;
  editingId = id;

  document.getElementById("editorTitle").textContent = "Edit Note";
  document.getElementById("cancelBtn").hidden = false;

  document.querySelectorAll("#noteColors button").forEach(btn => {
    btn.classList.toggle("selected", btn.style.backgroundColor === hexToRgb(note.color));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteNote(id) {
  if (!confirm("Are you sure you want to delete this note?")) return;
  notes = notes.filter(note => note.id !== id);
  saveToStorage();
  displayNotes();
}

function togglePin(id) {
  const note = notes.find(item => item.id === id);
  if (!note) return;
  note.pinned = !note.pinned;
  saveToStorage();
  displayNotes();
}

function resetEditor() {
  document.getElementById("noteTitle").value = "";
  document.getElementById("noteContent").value = "";
  document.getElementById("editorTitle").textContent = "Create a New Note";
  document.getElementById("cancelBtn").hidden = true;
  editingId = null;
  selectedColor = "#ffb3ba";
  document.querySelectorAll("#noteColors button").forEach(btn => btn.classList.remove("selected"));
}

const savedBackground = localStorage.getItem("colorNotesBackground") || "#fff5f5";
changeBackground(savedBackground);
displayNotes();

let notes = [];
try {
  const saved = JSON.parse(localStorage.getItem('colorNotesV2'));
  notes = Array.isArray(saved) ? saved : [];
} catch (error) { notes = []; }

let selectedColor = '#ffb3ba';
let editingId = null;

function persistNotes() {
  localStorage.setItem('colorNotesV2', JSON.stringify(notes));
}

function showPage(pageId) {
  ['homePage', 'editorPage', 'settingsPage'].forEach(id => {
    document.getElementById(id).hidden = id !== pageId;
  });
}

function openEditor(id = null) {
  editingId = id;
  if (id !== null) {
    const note = notes.find(item => item.id === id);
    if (!note) return;
    document.getElementById('editorHeading').textContent = 'Edit Note';
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content;
    selectedColor = note.color;
  } else {
    document.getElementById('editorHeading').textContent = 'New Note';
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    selectedColor = '#ffb3ba';
  }
  updateSelectedNoteColor();
  showPage('editorPage');
  window.scrollTo({top:0, behavior:'smooth'});
  document.getElementById('noteTitle').focus();
}

function closeEditor() {
  editingId = null;
  showPage('homePage');
  renderNotes();
}

function openSettings() {
  showPage('settingsPage');
  window.scrollTo({top:0, behavior:'smooth'});
}

function closeSettings() {
  showPage('homePage');
}

function selectNoteColor(color, button) {
  selectedColor = color;
  document.querySelectorAll('#noteColors button').forEach(item => item.classList.remove('selected'));
  if (button) button.classList.add('selected');
}

function updateSelectedNoteColor() {
  document.querySelectorAll('#noteColors button').forEach(button => {
    button.classList.toggle('selected', button.style.backgroundColor === toRgb(selectedColor));
  });
}

function toRgb(hex) {
  const value = hex.replace('#','');
  const number = parseInt(value,16);
  return `rgb(${number >> 16}, ${(number >> 8) & 255}, ${number & 255})`;
}

function changeBackground(color, button) {
  document.body.style.backgroundColor = color;
  document.body.classList.toggle('dark-background', color === '#222831' || color === '#1e293b');
  localStorage.setItem('colorNotesBackgroundV2', color);
  document.querySelectorAll('#backgroundColors button').forEach(item => item.classList.remove('selected'));
  if (button) button.classList.add('selected');
  else {
    const match = [...document.querySelectorAll('#backgroundColors button')]
      .find(item => item.style.backgroundColor === toRgb(color));
    if (match) match.classList.add('selected');
  }
}

function saveNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value.trim();
  if (!title || !content) {
    alert('Please enter a note title and write something.');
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
  } else {
    notes.unshift({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title, content, color:selectedColor, pinned:false,
      date:new Date().toLocaleString()
    });
  }
  persistNotes();
  editingId = null;
  showPage('homePage');
  renderNotes();
}

function renderNotes() {
  const container = document.getElementById('notesContainer');
  const empty = document.getElementById('emptyState');
  const searchWrap = document.getElementById('searchWrap');
  const query = document.getElementById('searchInput').value.trim().toLowerCase();

  const filtered = notes.filter(note =>
    note.title.toLowerCase().includes(query) ||
    note.content.toLowerCase().includes(query)
  ).sort((a,b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  container.replaceChildren();
  empty.hidden = notes.length > 0;
  searchWrap.hidden = notes.length === 0;

  if (notes.length > 0 && filtered.length === 0) {
    const message = document.createElement('p');
    message.className = 'muted';
    message.textContent = 'No notes match your search.';
    container.appendChild(message);
  }

  filtered.forEach(note => {
    const card = document.createElement('article');
    card.className = 'note-card';
    card.style.backgroundColor = note.color || '#ffffba';

    const head = document.createElement('div');
    head.className = 'note-card-head';
    const title = document.createElement('h3');
    title.textContent = note.title;
    const pin = document.createElement('button');
    pin.className = 'pin-btn';
    pin.type = 'button';
    pin.textContent = note.pinned ? '📌' : '📍';
    pin.title = note.pinned ? 'Unpin note' : 'Pin note';
    pin.onclick = () => togglePin(note.id);
    head.append(title,pin);

    const content = document.createElement('p');
    content.textContent = note.content;
    const date = document.createElement('div');
    date.className = 'note-date';
    date.textContent = note.updatedAt ? `Updated: ${note.updatedAt}` : note.date;

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const edit = document.createElement('button');
    edit.type = 'button'; edit.textContent = '✏️ Edit';
    edit.onclick = () => openEditor(note.id);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.textContent = '🗑️ Delete';
    remove.onclick = () => deleteNote(note.id);
    actions.append(edit,remove);
    card.append(head,content,date,actions);
    container.appendChild(card);
  });
}

function togglePin(id) {
  const note = notes.find(item => item.id === id);
  if (!note) return;
  note.pinned = !note.pinned;
  persistNotes();
  renderNotes();
}

function deleteNote(id) {
  if (!confirm('Are you sure you want to delete this note?')) return;
  notes = notes.filter(item => item.id !== id);
  persistNotes();
  renderNotes();
}

const savedBackground = localStorage.getItem('colorNotesBackgroundV2') || '#fff5f5';
changeBackground(savedBackground);
renderNotes();

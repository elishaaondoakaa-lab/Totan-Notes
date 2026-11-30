
const editor = document.getElementById("editor");
const newNoteBtn = document.getElementById("newNoteBtn");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const notesContainer = document.getElementById("notesContainer");
const searchInput = document.getElementById("searchInput");

let notes = JSON.parse(localStorage.getItem("totanNotes")) || [];
let editingId = null;

// Save notes to browser storage
function saveToStorage() {
    localStorage.setItem("totanNotes", JSON.stringify(notes));
}

// Open editor
newNoteBtn.addEventListener("click", () => {
    editingId = null;
    noteTitle.value = "";
    noteContent.value = "";
    editor.classList.add("active");
    noteTitle.focus();
});

// Close editor
cancelBtn.addEventListener("click", () => {
    editor.classList.remove("active");
});

// Save or update note
saveBtn.addEventListener("click", () => {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (!title && !content) {
        alert("Please write something first!");
        return;
    }

    if (editingId !== null) {
        notes = notes.map(note => {
            if (note.id === editingId) {
                return {
                    ...note,
                    title,
                    content,
                    updated: new Date().toLocaleString()
                };
            }
            return note;
        });
    } else {
        notes.unshift({
            id: Date.now(),
            title: title || "Untitled Note",
            content,
            updated: new Date().toLocaleString()
        });
    }

    saveToStorage();
    renderNotes();

    editor.classList.remove("active");
    noteTitle.value = "";
    noteContent.value = "";
    editingId = null;
});

// Display notes
function renderNotes() {
    const search = searchInput.value.toLowerCase();

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(search) ||
        note.content.toLowerCase().includes(search)
    );

    notesContainer.innerHTML = "";

    if (filteredNotes.length === 0) {
        notesContainer.innerHTML =
            '<div class="empty">No notes found. Create your first note!</div>';
        return;
    }

    filteredNotes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note";

        const title = document.createElement("h3");
        title.textContent = note.title || "Untitled Note";

        const content = document.createElement("p");
        content.textContent = note.content;

        const date = document.createElement("small");
        date.textContent = "Updated: " + note.updated;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editNote(note.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteNote(note.id));

        actions.append(editBtn, deleteBtn);
        card.append(title, content, date, actions);
        notesContainer.appendChild(card);
    });
}

// Edit note
function editNote(id) {
    const note = notes.find(n => n.id === id);

    if (!note) return;

    editingId = id;
    noteTitle.value = note.title;
    noteContent.value = note.content;

    editor.classList.add("active");
    noteTitle.focus();
}

// Delete note
function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    notes = notes.filter(note => note.id !== id);

    saveToStorage();
    renderNotes();
}

// Search notes
searchInput.addEventListener("input", renderNotes);

// Initial display
renderNotes();

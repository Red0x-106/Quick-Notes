const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const saveNote = document.getElementById("saveNote");
const clearNotes = document.getElementById("clearNotes");
const searchNotes = document.getElementById("searchNotes");
const showAll = document.getElementById("showAll");
const showPinned = document.getElementById("showPinned");
const notesList = document.getElementById("notesList");
const wordCount = document.getElementById("wordCount");

const STORAGE_KEY = "quickNotes";

let notes = [];
let editingId = null;
let pinnedOnly = false;


function loadNotes() {
    try {
        const savedNotes = localStorage.getItem(STORAGE_KEY);

        if (savedNotes) {
            const data = JSON.parse(savedNotes);

            if (Array.isArray(data)) {
                notes = data;
            }
        }
    } catch (error) {
        console.log("Error loading notes:", error);
        notes = [];
    }

    displayNotes();
}


function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
        return true;
    } catch (error) {
        console.log("Error saving notes:", error);
        alert("Could not save notes.");
        return false;
    }
}


function updateWordCount() {
    const text = noteContent.value.trim();

    const words = text.length === 0
        ? []
        : text.split(/\s+/);

    wordCount.textContent =
        words.length + (words.length === 1 ? " word" : " words");
}

function clearEditor() {
    noteTitle.value = "";
    noteContent.value = "";

    editingId = null;
    saveNote.textContent = "Save Notes";

    updateWordCount();
}

function createNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (title === "" && content === "") {
        alert("Write something before saving!");
        return;
    }

    if (editingId !== null) {
        const note = notes.find(item => item.id === editingId);

        if (note) {
            note.title = title || "Untitled Note";
            note.content = content;
        }
    } else {
        const newNote = {
            id: Date.now(),
            title: title || "Untitled Note",
            content: content,
            pinned: false,
            date: new Date().toLocaleDateString()
        };

        notes.unshift(newNote);
    }

    if (!saveToStorage()) return;

    clearEditor();

    searchNotes.value = "";
    pinnedOnly = false;

    displayNotes();
}

function editNote(id) {
    const note = notes.find(item => item.id === id);

    if (!note) return;

    noteTitle.value = note.title;
    noteContent.value = note.content;

    editingId = id;
    saveNote.textContent = "Update Note";

    updateWordCount();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


function deleteNote(id) {
    if (!confirm("Do you want to delete this note?")) {
        return;
    }

    notes = notes.filter(item => item.id !== id);

    if (editingId === id) {
        clearEditor();
    }

    if (saveToStorage()) {
        displayNotes();
    }
}


function togglePin(id) {
    const note = notes.find(item => item.id === id);

    if (!note) return;

    note.pinned = !note.pinned;

    if (saveToStorage()) {
        displayNotes();
    }
}


function createButton(text, className, action) {
    const button = document.createElement("button");

    button.textContent = text;
    button.className = className;
    button.type = "button";

    button.addEventListener("click", action);

    return button;
}


function displayNotes() {
    const searchText = searchNotes.value.trim().toLowerCase();

    let filteredNotes = notes.filter(note => {
        const title = String(note.title || "").toLowerCase();
        const content = String(note.content || "").toLowerCase();

        const matchesSearch =
            title.includes(searchText) ||
            content.includes(searchText);

        const matchesPinned =
            !pinnedOnly || note.pinned === true;

        return matchesSearch && matchesPinned;
    });

    filteredNotes.sort((a, b) => {
        return Number(b.pinned) - Number(a.pinned) ||
               Number(b.id) - Number(a.id);
    });

    notesList.innerHTML = "";

    if (filteredNotes.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-message";

        const heading = document.createElement("p");
        const message = document.createElement("span");

        if (searchText) {
            heading.textContent = "No notes found.";
            message.textContent = "Try another search.";
        } else if (pinnedOnly) {
            heading.textContent = "No pinned notes.";
            message.textContent = "Pin a note to see it here.";
        } else {
            heading.textContent = "No notes yet.";
            message.textContent = "Create your first note above.";
        }

        empty.appendChild(heading);
        empty.appendChild(message);

        notesList.appendChild(empty);
        return;
    }

    filteredNotes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note";

        const title = document.createElement("h3");
        title.textContent = note.title || "Untitled Note";

        const content = document.createElement("p");
        content.textContent = note.content || "";

        const date = document.createElement("small");
        date.textContent = "Created: " + (note.date || "Unknown");

        const buttons = document.createElement("div");
        buttons.className = "note-buttons";

        const editButton = createButton("Edit", "edit", () => {
            editNote(note.id);
        });

        const pinButton = createButton(
            note.pinned ? "Unpin" : "Pin",
            "pin",
            () => {
                togglePin(note.id);
            }
        );

        const deleteButton = createButton("Delete", "delete", () => {
            deleteNote(note.id);
        });

        buttons.appendChild(editButton);
        buttons.appendChild(pinButton);
        buttons.appendChild(deleteButton);

        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(date);
        card.appendChild(buttons);

        notesList.appendChild(card);
    });
}

saveNote.addEventListener("click", createNote);

clearNotes.addEventListener("click", clearEditor);

noteContent.addEventListener("input", updateWordCount);

searchNotes.addEventListener("input", displayNotes);

showAll.addEventListener("click", () => {
    pinnedOnly = false;
    searchNotes.value = "";
    displayNotes();
});

showPinned.addEventListener("click", () => {
    pinnedOnly = true;
    searchNotes.value = "";
    displayNotes();
});

loadNotes();
updateWordCount();
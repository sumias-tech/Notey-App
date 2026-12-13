
// Open or close theme menu
function toggleThemeMenu() {
    document.getElementById("themeMenu").classList.toggle("show");
}

// Change theme
function changeTheme(theme) {
    document.body.classList.remove("professional", "dark");

    if (theme === "professional") {
        document.body.classList.add("professional");
    } else if (theme === "dark") {
        document.body.classList.add("dark");
    }

    localStorage.setItem("studyBloomTheme", theme);

    document.getElementById("themeMenu").classList.remove("show");
}

// Restore saved theme when page loads
document.addEventListener("DOMContentLoaded", function () {
    const savedTheme = localStorage.getItem("studyBloomTheme") || "pastel";

    changeTheme(savedTheme);
    renderRecentNotes();
});

document.getElementById("newNoteName").addEventListener("input", function () {
    document.getElementById("noteNameError").textContent = "";
    this.setAttribute("aria-invalid", "false");
});

function openNotes() {
    const popup = document.getElementById("notePopup");
    const input = document.getElementById("newNoteName");
    const error = document.getElementById("noteNameError");

    renderRecentNotes();
    popup.classList.add("show");
    input.value = "";
    error.textContent = "";
    input.setAttribute("aria-invalid", "false");
    input.focus();
}

function closeNotePopup() {
    document.getElementById("notePopup").classList.remove("show");
}

function getSavedNotes() {
    const savedNotes = localStorage.getItem("studyBloomNotes");
    if (!savedNotes) {
        return [];
    }

    const notes = JSON.parse(savedNotes);
    if (!Array.isArray(notes) || notes.some(note =>
        !note || typeof note.title !== "string" || !note.title.trim()
    )) {
        throw new Error("Saved notes have an invalid format.");
    }

    return notes;
}

function openSavedNote(title) {
    window.location.href = "note.html?title=" + encodeURIComponent(title);
}

function renderRecentNotes() {
    const list = document.getElementById("existingNotesList");
    const emptyMessage = document.getElementById("existingNotesEmpty");
    const homeGrid = document.getElementById("recentNotesGrid");
    const homeEmptyMessage = document.getElementById("recentNotesEmpty");

    list.replaceChildren();
    homeGrid.replaceChildren();

    let notes;
    try {
        notes = getSavedNotes().slice().reverse();
    } catch (storageError) {
        console.error("Unable to load saved notes.", storageError);
        emptyMessage.textContent = "Saved notes could not be loaded.";
        homeEmptyMessage.textContent = "Saved notes could not be loaded.";
        emptyMessage.hidden = false;
        homeEmptyMessage.hidden = false;
        return;
    }

    const recentNotes = notes.slice(0, 5);
    emptyMessage.hidden = recentNotes.length > 0;
    homeEmptyMessage.hidden = recentNotes.length > 0;

    recentNotes.forEach(note => {
        const pickerButton = document.createElement("button");
        pickerButton.type = "button";
        pickerButton.className = "existing-note-button";
        pickerButton.textContent = "📝 " + note.title;
        pickerButton.addEventListener("click", function () {
            openSavedNote(note.title);
        });
        list.appendChild(pickerButton);

        const recentCard = document.createElement("button");
        recentCard.type = "button";
        recentCard.className = "notebook pink recent-note";

        const icon = document.createElement("span");
        icon.textContent = "📝";
        const title = document.createElement("span");
        title.className = "recent-note-title";
        title.textContent = note.title;
        const updated = document.createElement("small");
        updated.className = "recent-note-updated";
        updated.textContent = note.updated ? "Updated " + note.updated : "Saved note";
        recentCard.append(icon, title, updated);
        recentCard.addEventListener("click", function () {
            openSavedNote(note.title);
        });
        homeGrid.appendChild(recentCard);
    });
}

function createNote() {
    const input = document.getElementById("newNoteName");
    const error = document.getElementById("noteNameError");
    const noteName = input.value.trim();

    if (!noteName) {
        error.textContent = "Please enter a note name.";
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
    }

    let notes;
    try {
        notes = getSavedNotes();
    } catch (storageError) {
        console.error("Unable to check saved note names.", storageError);
        error.textContent = "Saved notes could not be checked. Please try again.";
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
    }

    const normalizedName = noteName.toLowerCase();
    if (notes.some(note => note.title.trim().toLowerCase() === normalizedName)) {
        error.textContent = "A note with this name already exists. Select it from Recent notes.";
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
    }

    error.textContent = "";
    input.setAttribute("aria-invalid", "false");
    window.location.href =
        "note.html?title=" + encodeURIComponent(noteName);
}

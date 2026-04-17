let addBtn;
let notesContainer;

document.addEventListener("DOMContentLoaded", () => {
    addBtn = document.getElementById("addBtn");
    notesContainer = document.getElementById("notesContainer");

    if (!addBtn || !notesContainer) {
        console.error("Required elements not found");
        return;
    }

    addBtn.addEventListener("click", () => {
        createNote();
    });

    try {
        loadNotes();
    } catch (e) {
        console.error("Error loading notes:", e);
    }
});

function createNote(text = "", drawing = "", index = null) {
    const note = document.createElement("div");
    note.classList.add("note");

    note.innerHTML = `
        <textarea placeholder="Write your note...">${text}</textarea>
        <canvas class="canvas" width="300" height="150"></canvas>
        <button class="saveBtn">Save</button>
    `;

    notesContainer.appendChild(note);

    const canvas = note.querySelector(".canvas");
    const ctx = canvas.getContext("2d");

    // restore drawing
    if (drawing) {
        const img = new Image();
        img.src = drawing;
        img.onload = () => {
            try {
                ctx.drawImage(img, 0, 0);
            } catch (e) {
                console.error("Error drawing image:", e);
            }
        };
        img.onerror = () => {
            console.error("Failed to load drawing");
        };
    }

    setupCanvas(canvas, ctx);
    setupSave(note, index);
}

function setupCanvas(canvas, ctx) {
    let isDrawing = false;

    canvas.addEventListener("mousedown", (e) => {
        isDrawing = true;
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
    });

    canvas.addEventListener("mouseup", () => {
        isDrawing = false;
    });

    canvas.addEventListener("mouseleave", () => {
        isDrawing = false;
    });

    canvas.addEventListener("mousemove", (e) => {
        if (!isDrawing) return;

        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
    });
}

function setupSave(note, index) {
    const textarea = note.querySelector("textarea");
    const canvas = note.querySelector(".canvas");
    const saveBtn = note.querySelector(".saveBtn");

    saveBtn.addEventListener("click", () => {
        saveNote(textarea.value, canvas.toDataURL(), index);
    });
}

function saveNote(text, drawing, index) {
    try {
        let notes = JSON.parse(localStorage.getItem("notes")) || [];

        if (index !== null) {
            notes[index] = { text, drawing };
        } else {
            notes.push({ text, drawing });
        }

        localStorage.setItem("notes", JSON.stringify(notes));
        reloadUI();
    } catch (e) {
        console.error("Error saving note:", e);
    }
}

function reloadUI() {
    notesContainer.innerHTML = "";
    loadNotes();
}

function loadNotes() {
    try {
        const notes = JSON.parse(localStorage.getItem("notes")) || [];
        notes.forEach((note, index) => {
            createNote(note.text, note.drawing, index);
        });
    } catch (e) {
        console.error("Error loading notes:", e);
    }
}
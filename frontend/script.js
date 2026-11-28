
let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d", { willReadFrequently: true });
let brushSize = document.getElementById("brush-size");
let brushValue = document.getElementById("brush-value");
let colors = document.querySelectorAll(".color");
let clearBtn = document.getElementById("clear");
let undoBtn = document.getElementById("undo");
let redoBtn = document.getElementById("redo");
let colorPicker = document.getElementById("color-picker");
let saveBtn = document.getElementById("save");
let galleryContainer = document.getElementById("gallery-container");
const API = "https://excile-draw-production.up.railway.app/api/drawings";
canvas.width = 1100;
canvas.height = 600;
canvas.style.touchAction = "none";

ctx.lineWidth = 3;

brushSize.addEventListener("input", () => {
    ctx.lineWidth = Number(brushSize.value);
    brushValue.textContent = brushSize.value + "px";
});

let isDrawing = false;
let currentColor = "black";
let history = [];
let step = -1;

// SAVE CANVAS STATE
function saveState() {
    step++;
    history = history.slice(0, step);
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

// GET MOUSE POSITION
function getPos(e) {
    let rect = canvas.getBoundingClientRect();

    let scaleX = canvas.width / rect.width;
    let scaleY = canvas.height / rect.height;

    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

// START DRAWING
function start(e) {
    e.preventDefault();
    isDrawing = true;

    let pos = getPos(e);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
}

// DRAW
function draw(e) {
    if (!isDrawing) return;

    let pos = getPos(e);

    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = currentColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
}

// STOP DRAWING
function stop() {
    if (!isDrawing) return;

    isDrawing = false;
    ctx.closePath();
    saveState();
}

// CANVAS EVENTS
canvas.addEventListener("mousedown", start);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stop);
canvas.addEventListener("mouseleave", stop);

canvas.addEventListener("touchstart", start, { passive: false });
canvas.addEventListener("touchmove", draw, { passive: false });
canvas.addEventListener("touchend", stop);

// COLORS
colors.forEach(c => {
    c.addEventListener("click", () => {
        currentColor = c.id;
    });
});

// COLOR PICKER
colorPicker.addEventListener("input", e => {
    currentColor = e.target.value;
});

// CLEAR CANVAS
clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveState();
});

// UNDO
undoBtn.addEventListener("click", () => {
    if (step > 0) {
        step--;
        ctx.putImageData(history[step], 0, 0);
    }
});

// REDO
redoBtn.addEventListener("click", () => {
    if (step < history.length - 1) {
        step++;
        ctx.putImageData(history[step], 0, 0);
    }
});

// INITIAL STATE
saveState();

// SAVE DRAWING
saveBtn.addEventListener("click", async () => {
    let name = prompt("Enter drawing name:");

    if (!name || !name.trim()) return;

    let image = canvas.toDataURL("image/png");

    try {
        let response = await fetch(`${API}/save`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name.trim(),
                image: image
            })
        });

        let data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Save failed");
        }

        alert("Drawing saved successfully!");
        loadDrawings();

    } catch (error) {
        console.log("Save error:", error);
        alert("Unable to save drawing!");
    }
});

// LOAD ALL SAVED DRAWINGS
async function loadDrawings() {
    try {
        let response = await fetch(API);

        if (!response.ok) {
            throw new Error("Unable to load drawings");
        }

        let drawings = await response.json();

        galleryContainer.innerHTML = "";

        drawings.forEach(drawing => {
            let card = document.createElement("div");
            card.className = "drawing-card";

            let img = document.createElement("img");
            img.src = drawing.image;

            let title = document.createElement("h3");
            title.textContent = drawing.name;

            // DELETE BUTTON
            let deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", async (e) => {
                e.stopPropagation();

                if (!confirm("Are you sure you want to delete this drawing?")) {
                    return;
                }

                try {
                    let deleteResponse = await fetch(
                        `${API}/${drawing._id}`,
                        { method: "DELETE" }
                    );

                    let result = await deleteResponse.json();

                    if (!deleteResponse.ok) {
                        throw new Error(result.message || "Delete failed");
                    }

                    alert("Drawing deleted!");
                    loadDrawings();

                } catch (error) {
                    console.log("Delete error:", error);
                    alert("Unable to delete drawing!");
                }
            });

            // OPEN SAVED DRAWING
            card.addEventListener("click", () => {
                let image = new Image();

                image.onload = () => {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);

                    ctx.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    history = [];
                    step = -1;
                    saveState();
                };

                image.src = drawing.image;
            });

            card.appendChild(img);
            card.appendChild(title);
            card.appendChild(deleteBtn);

            galleryContainer.appendChild(card);
        });

    } catch (error) {
        console.log("Error loading drawings:", error);
    }
}

// LOAD GALLERY WHEN WEBSITE OPENS
loadDrawings();

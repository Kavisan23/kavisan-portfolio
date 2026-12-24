
const activationSelect = document.getElementById("activation-select");
const zInput = document.getElementById("z-input");
const zSlider = document.getElementById("z-slider");

const functionValue = document.getElementById("function-value");
const derivativeValue = document.getElementById("derivative-value");

// Aktivierungsfunktion berechnen
function activate(z, type) {
    switch (type) {
        case "linear":
            return z;

        case "relu":
            return Math.max(0, z);

        case "sigmoid":
            return 1 / (1 + Math.exp(-z));

        case "tanh":
            return Math.tanh(z);
    }
}

// Ableitung berechnen
function derivative(z, type) {
    switch (type) {
        case "linear":
            return 1;

        case "relu":
            if (z > 0) return 1;
            if (z < 0) return 0;
            return NaN; // Bei z = 0 nicht definiert

        case "sigmoid":
            const s = activate(z, "sigmoid");
            return s * (1 - s);

        case "tanh":
            return 1 - Math.tanh(z) ** 2;
    }
}


// =====================================
// Funktionskurve zeichnen
// =====================================

const functionPath = document.getElementById("function-path");
const derivativePath = document.getElementById("derivative-path");
const activePoint = document.getElementById("active-point");

function drawChart() {
    const type = activationSelect.value;
    const z = Number(zInput.value);

    // Wertebereich der x-Achse: -5 bis 5
    const minX = -5;
    const maxX = 5;

    // Darstellung innerhalb des SVG
    const centerX = 300;
    const centerY = 160;

    const scaleX = 50;
    const scaleY = 24;

    let pathData = "";

    // Funktionskurve aus vielen Punkten erzeugen
    for (let x = minX; x <= maxX; x += 0.05) {
        const y = activate(x, type);

        const svgX = centerX + x * scaleX;
        const svgY = centerY - y * scaleY;

        pathData += `${pathData === "" ? "M" : "L"} ${svgX} ${svgY} `;
    }

    functionPath.setAttribute("d", pathData);
    

    let derivativePathData = "";
    let previousDerivative = null;

    for (let i = 0; i <= 200; i++) {
        const x = minX + (maxX - minX) * i / 200;
        const gradient = derivative(x, type);

        // An Stellen ohne definierte Ableitung
        // darf keine Linie gezeichnet werden.
        if (!Number.isFinite(gradient)) {
            previousDerivative = null;
            continue;
        }

        const svgX = centerX + x * scaleX;
        const svgY = centerY - gradient * scaleY;

        // ReLU hat bei z = 0 eine Sprungstelle.
        // Die beiden Abschnitte dürfen wir nicht verbinden.
        const discontinuity =
            type === "relu" &&
            previousDerivative !== null &&
            gradient !== previousDerivative;

        const command =
            previousDerivative === null || discontinuity
                ? "M"
                : "L";

        derivativePathData +=
            `${command} ${svgX} ${svgY} `;

        previousDerivative = gradient;
    }

    derivativePath.setAttribute("d", derivativePathData);

    // Aktuellen Eingabewert markieren
    if (
        zInput.value.trim() === "" ||
        !Number.isFinite(z) ||
        z < minX ||
        z > maxX
    ) {
        activePoint.style.display = "none";
        return;
    }

    const output = activate(z, type);

    activePoint.style.display = "block";
    activePoint.setAttribute("cx", centerX + z * scaleX);
    activePoint.setAttribute("cy", centerY - output * scaleY);
}

function updateFunctionDescription(type) {
    const descriptions = {
        linear: {
            name: "Linear",
            text: "Die Eingabe wird unverändert weitergegeben. Die Ableitung beträgt immer 1."
        },
        relu: {
            name: "ReLU",
            text: "Negative Eingaben werden auf null gesetzt. Positive Eingaben bleiben unverändert."
        },
        sigmoid: {
            name: "Sigmoid",
            text: "Die Funktion bildet Eingaben auf Werte zwischen 0 und 1 ab."
        },
        tanh: {
            name: "Tanh",
            text: "Die Funktion bildet Eingaben auf Werte zwischen -1 und 1 ab."
        }
    };

    const info = descriptions[type];

    document.getElementById("function-name").textContent = info.name;
    document.getElementById("function-description").textContent = info.text;
}

// Ergebnisse aktualisieren
function updateResults() {
    const z = Number(zInput.value);
    const type = activationSelect.value;
    updateFunctionDescription(type);

    if (zInput.value.trim() === "" || !Number.isFinite(z)) {
        functionValue.textContent = "–";
        derivativeValue.textContent = "–";
        return;
    }

    const output = activate(z, type);
    const gradient = derivative(z, type);

    functionValue.textContent = output.toFixed(4);

    derivativeValue.textContent = Number.isNaN(gradient)
        ? "Nicht definiert"
        : gradient.toFixed(4);
    
        drawChart();
}

// Regler → Zahlenfeld
zSlider.addEventListener("input", () => {
    zInput.value = zSlider.value;
    updateResults();
});

// Zahlenfeld → Regler
zInput.addEventListener("input", () => {
    const z = Number(zInput.value);

    if (zInput.value.trim() !== "" && Number.isFinite(z)) {
        const min = Number(zSlider.min);
        const max = Number(zSlider.max);

        zSlider.value = Math.max(min, Math.min(max, z));
    }

    updateResults();
});

// Aktivierungsfunktion wechseln
activationSelect.addEventListener("change", updateResults);

// Initiale Berechnung
updateResults();

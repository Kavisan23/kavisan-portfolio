
// ==========================================
// Kapitel 3 – Matrix & Layer Explorer
// ==========================================

// Eingabevektor: 2 Werte
const x = [2, 3];

// Gewichtsmatrix: 3 Zeilen, 2 Spalten
const W = [
    [0.5, 0.2],
    [0.1, 0.4],
    [0.3, 0.6]
];

// Bias-Vektor: 3 Werte
const b = [0.1, -0.2, 0.3];

// Dense Layer: z = W * x + b
function denseForward() {
    return W.map((row, i) => {
        const weightedSum = row.reduce(
            (sum, weight, j) => sum + weight * x[j],
            0
        );

        return weightedSum + b[i];
    });
}

// Vektor oder Matrix im Browser darstellen

function renderValues(containerId, values) {
    const container = document.getElementById(containerId);

    const rows = Array.isArray(values[0])
        ? values
        : values.map(value => [value]);

    const editable = containerId !== "output-vector";

    container.innerHTML = `
        <div class="math-grid">
            ${rows.map((row, i) => `
                <div class="math-row">
                    ${row.map((value, j) => {
                        if (!editable) {
                            return `<span>${value.toFixed(2)}</span>`;
                        }

                        return `
                            <input
                                type="number"
                                class="matrix-input"
                                data-row="${i}"
                                data-col="${j}"
                                value="${value.toFixed(2)}"
                                step="any"
                                aria-label="${containerId} Zeile ${i + 1}, Spalte ${j + 1}"
                            >
                        `;
                    }).join("")}
                </div>
            `).join("")}
        </div>
    `;
}

function updateMatrixDisplay() {
    const z = denseForward();

    renderValues("weight-matrix", W);
    renderValues("input-vector", x);
    renderValues("bias-vector", b);
    renderValues("output-vector", z);

        z.forEach((value, index) => {
        document.getElementById(`output-value-${index}`).textContent =
            value.toFixed(2);
    });
        x.forEach((value, index) => {
        document.getElementById(`input-value-${index}`).textContent =
            value.toFixed(2);
    });
}

function enableMatrixEditing() {
    const matrixSection = document.querySelector(".matrix-section");

    matrixSection.addEventListener("change", (event) => {
        const input = event.target;

        // Nur editierbare Matrixfelder verarbeiten
        if (!input.matches(".matrix-input")) {
            return;
        }

        const value = Number(input.value);

        if (input.value.trim() === "" || !Number.isFinite(value)) {
            updateMatrixDisplay();
            highlightSelectedNeuron();
            return;
        }

        const containerId = input.closest("[id]").id;
        const row = Number(input.dataset.row);
        const col = Number(input.dataset.col);

        // Tatsächliche Daten aktualisieren
        if (containerId === "weight-matrix") {
            W[row][col] = value;
        } else if (containerId === "input-vector") {
            x[row] = value;
        } else if (containerId === "bias-vector") {
            b[row] = value;
        }

        // Alle Darstellungen synchronisieren
        updateMatrixDisplay();
        updateCalculationBreakdown();
        highlightSelectedNeuron();
    });
}


// ==========================================
// Berechnung eines einzelnen Neurons
// ==========================================

const neuronSelect = document.getElementById("selected-neuron");

function updateCalculationBreakdown() {
    const neuronIndex = Number(neuronSelect.value);

    // Die entsprechende Zeile der Gewichtsmatrix
    const weights = W[neuronIndex];
    const bias = b[neuronIndex];

    const contribution1 = weights[0] * x[0];
    const contribution2 = weights[1] * x[1];

    const z = contribution1 + contribution2 + bias;

    const container = document.getElementById("calculation-steps");

    container.innerHTML = `
        <div class="calculation-row">
            <span>1. Erster gewichteter Beitrag</span>
            <strong>${weights[0].toFixed(2)} × ${x[0].toFixed(2)}
            = ${contribution1.toFixed(2)}</strong>
        </div>

        <div class="calculation-row">
            <span>2. Zweiter gewichteter Beitrag</span>
            <strong>${weights[1].toFixed(2)} × ${x[1].toFixed(2)}
            = ${contribution2.toFixed(2)}</strong>
        </div>

        <div class="calculation-row">
            <span>3. Bias addieren</span>
            <strong>${bias.toFixed(2)}</strong>
        </div>

        <div class="calculation-row result">
            <span>Ergebnis z${neuronIndex + 1}</span>
            <strong>${z.toFixed(2)}</strong>
        </div>
    `;
}

function enableWeightEditing() {
    const input = document.getElementById("weight-11");

    input.addEventListener("change", () => {
        const newWeight = Number(input.value);

        if (input.value.trim() === "" || !Number.isFinite(newWeight)) {
            return;
        }

        W[0][0] = newWeight;

        updateMatrixDisplay();
        updateCalculationBreakdown();
        highlightSelectedNeuron();
        enableWeightEditing();
    });
}

neuronSelect.addEventListener("change", () => {
    updateCalculationBreakdown();
    highlightSelectedNeuron();
});

// Erste Berechnung beim Laden
updateMatrixDisplay();

updateCalculationBreakdown();


function highlightSelectedNeuron() {
    const selected = Number(neuronSelect.value);

    // Verbindungen hervorheben
    document.querySelectorAll(
        ".layer-connections line"
    ).forEach((line) => {
        const index = Number(line.dataset.neuron);
        line.classList.toggle("active", index === selected);
    });

    // Ausgabeneuron hervorheben
    document.querySelectorAll(
        ".output-nodes circle"
    ).forEach((circle) => {
        const index = Number(circle.dataset.neuron);
        circle.classList.toggle("active", index === selected);
    });

    // Entsprechende Matrixzeile hervorheben
    document.querySelectorAll(
        "#weight-matrix .math-row"
    ).forEach((row, index) => {
        row.classList.toggle("active", index === selected);
    });
}

function enableNeuronClick() {
    const outputNodes = document.querySelectorAll(
        ".output-nodes circle"
    );

    outputNodes.forEach((circle) => {
        circle.addEventListener("click", () => {

            // Ausgewähltes Neuron ermitteln
            const neuronIndex = circle.dataset.neuron;

            // Dropdown synchronisieren
            neuronSelect.value = neuronIndex;

            // Berechnung und Hervorhebung aktualisieren
            updateCalculationBreakdown();
            highlightSelectedNeuron();
        });
    });
}

highlightSelectedNeuron();

// enableWeightEditing();

enableMatrixEditing();

enableNeuronClick();
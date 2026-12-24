
/* =========================================
   Kapitel 4 – Network Visualizer
   ========================================= */

// Hidden Layer: 2 Eingaben → 3 Neuronen
const W1 = [
    [0.5, 0.2],
    [0.1, 0.4],
    [0.3, 0.6]
];

const b1 = [0.1, -0.2, 0.3];

// Output Layer: 3 Neuronen → 1 Neuron
const W2 = [0.5, -0.2, 0.4];
let b2 = -1.0;

// Aktivierungsfunktion
function relu(z) {
    return Math.max(0, z);
}

// Vollständiger Forward Pass
function forward(x) {

    // 1. Hidden Layer: z = W1 * x + b1
    const hiddenZ = W1.map((row, i) => {
        return row.reduce(
            (sum, weight, j) => sum + weight * x[j],
            0
        ) + b1[i];
    });

    // 2. ReLU-Aktivierung
    const hiddenA = hiddenZ.map(relu);

    // 3. Output Layer: y = W2 * hiddenA + b2
    const prediction = W2.reduce(
        (sum, weight, i) => sum + weight * hiddenA[i],
        b2
    );

    return {
        hiddenZ,
        hiddenA,
        prediction
    };
}


function updateForwardSteps(result) {
    const container = document.getElementById("forward-steps");

    const formatVector = (values) =>
        values.map(value => value.toFixed(2)).join(", ");

    container.innerHTML = `
        <div class="forward-step">
            <span class="step-label">01 / Hidden Layer</span>
            <p>z⁽¹⁾ = W⁽¹⁾x + b⁽¹⁾</p>
            <strong>[${formatVector(result.hiddenZ)}]</strong>
        </div>

        <div class="forward-step">
            <span class="step-label">02 / ReLU Activation</span>
            <p>a⁽¹⁾ = ReLU(z⁽¹⁾)</p>
            <strong>[${formatVector(result.hiddenA)}]</strong>
        </div>

        <div class="forward-step">
            <span class="step-label">03 / Output Layer</span>
            <p>ŷ = W⁽²⁾a⁽¹⁾ + b⁽²⁾</p>
            <strong>${result.prediction.toFixed(4)}</strong>
        </div>
    `;
}


function updateNetworkDiagram(result, x) {
    result.hiddenA.forEach((activation, index) => {
        const circle = document.getElementById(`hidden-node-${index}`);
        const label = document.getElementById(`hidden-value-${index}`);

        label.textContent = activation.toFixed(2);

        // Blau bei Aktivierung, Grau bei ReLU = 0
        circle.classList.toggle("inactive", activation === 0);
    });

    x.forEach((value, index) => {
        document.getElementById(`input-value-${index}`).textContent =
            value.toFixed(2);
    });

    document.getElementById("output-value").textContent =
        result.prediction.toFixed(2);
}



function renderParameterGroup(containerId, values, prefix) {
    const container = document.getElementById(containerId);

    container.innerHTML = values.map((value, index) => {
        let label;

        if (containerId === "hidden-weight-controls") {
            const row = Math.floor(index / 2) + 1;
            const col = (index % 2) + 1;
            label = `w${row}${col}⁽¹⁾`;
        } else if (containerId === "hidden-bias-controls") {
            label = `b${index + 1}⁽¹⁾`;
        } else if (containerId === "output-weight-controls") {
            label = `w1${index + 1}⁽²⁾`;
        } else {
            label = "b1⁽²⁾";
        }

        return `
            <label class="advanced-parameter">
                <span>${label}</span>
                <input
                    type="number"
                    value="${value.toFixed(2)}"
                    step="any"
                    data-index="${index}"
                >
            </label>
        `;
    }).join("");
}


function renderAdvancedParameters() {
    // W1: 3 × 2 = 6 Gewichte
    const hiddenWeights = W1.flat();

    renderParameterGroup(
        "hidden-weight-controls",
        hiddenWeights,
        "w"
    );

    // b1: 3 Bias-Werte
    renderParameterGroup(
        "hidden-bias-controls",
        b1,
        "b"
    );

    // W2: 3 Gewichte
    renderParameterGroup(
        "output-weight-controls",
        W2,
        "w"
    );

    // b2: 1 Bias
    renderParameterGroup(
        "output-bias-controls",
        [b2],
        "b"
    );
}


function enableAdvancedParameterEditing() {
    const advanced = document.getElementById("advanced-parameters");

    advanced.addEventListener("change", (event) => {
        const input = event.target;

        // Nur Parameter-Eingabefelder beachten
        if (!input.matches(".advanced-parameter input")) {
            return;
        }

        const value = Number(input.value);

        // Ungültige Eingaben zurücksetzen
        if (input.value.trim() === "" || !Number.isFinite(value)) {
            renderAdvancedParameters();
            return;
        }

        const index = Number(input.dataset.index);
        const group = input.parentElement.parentElement.id;

        switch (group) {
            case "hidden-weight-controls": {
                const row = Math.floor(index / 2);
                const col = index % 2;

                W1[row][col] = value;
                break;
            }

            case "hidden-bias-controls":
                b1[index] = value;
                break;

            case "output-weight-controls":
                W2[index] = value;
                break;

            case "output-bias-controls":
                b2 = value;
                break;
        }

        // Netzwerk mit neuen Parametern berechnen
        updateNetwork();
    });
}


function resetNetworkParameters() {
    // Hidden Layer – ursprüngliche Gewichte
    const initialW1 = [
        [0.5, 0.2],
        [0.1, 0.4],
        [0.3, 0.6]
    ];

    const initialB1 = [0.1, -0.2, 0.3];

    // Output Layer – ursprüngliche Gewichte
    const initialW2 = [0.5, -0.2, 0.4];
    const initialB2 = -1.0;

    // Bestehende Arrays zurücksetzen
    W1.forEach((row, i) => {
        row.forEach((_, j) => {
            W1[i][j] = initialW1[i][j];
        });
    });

    b1.forEach((_, i) => {
        b1[i] = initialB1[i];
    });

    W2.forEach((_, i) => {
        W2[i] = initialW2[i];
    });

    b2 = initialB2;

    // Eingabefelder und Berechnung aktualisieren
    renderAdvancedParameters();
    updateNetwork();
}

// Eingaben auslesen und Vorhersage aktualisieren
function updateNetwork() {
    const x1Input = document.getElementById("input-x1");
    const x2Input = document.getElementById("input-x2");

    if (
        x1Input.value.trim() === "" ||
        x2Input.value.trim() === ""
    ) {
        document.getElementById("prediction-value").textContent = "–";
        return;
    }

    const x = [
        Number(x1Input.value),
        Number(x2Input.value)
    ];

    if (!x.every(Number.isFinite)) {
        document.getElementById("prediction-value").textContent = "–";
        return;
    }

    const result = forward(x);
    updateForwardSteps(result);
    updateNetworkDiagram(result, x);
    updateNeuronDetails();

    document.getElementById("prediction-value").textContent =
        result.prediction.toFixed(4);

    console.log("Hidden Z:", result.hiddenZ);
    console.log("Hidden A:", result.hiddenA);
    console.log("Prediction:", result.prediction);
}

// Änderungen an den Eingaben beobachten
document.getElementById("input-x1")
    .addEventListener("input", updateNetwork);

document.getElementById("input-x2")
    .addEventListener("input", updateNetwork);


let selectedHiddenNeuron = null;

function updateNeuronDetails() {
    const container = document.getElementById("neuron-details");

    if (selectedHiddenNeuron === null) {
        container.innerHTML = "";
        return;
    }

    const x = [
        Number(document.getElementById("input-x1").value),
        Number(document.getElementById("input-x2").value)
    ];

    if (
        document.getElementById("input-x1").value.trim() === "" ||
        document.getElementById("input-x2").value.trim() === "" ||
        !x.every(Number.isFinite)
    ) {
        container.textContent = "Bitte gültige Eingabewerte eingeben.";
        return;
    }

    const i = selectedHiddenNeuron;
    const contribution1 = W1[i][0] * x[0];
    const contribution2 = W1[i][1] * x[1];
    const z = contribution1 + contribution2 + b1[i];
    const a = relu(z);

    container.innerHTML = `
        <h3>Hidden-Neuron ${i + 1}</h3>

        <div class="detail-row">
            <span>Erster gewichteter Beitrag</span>
            <strong>${W1[i][0].toFixed(2)} × ${x[0].toFixed(2)}
                = ${contribution1.toFixed(2)}</strong>
        </div>

        <div class="detail-row">
            <span>Zweiter gewichteter Beitrag</span>
            <strong>${W1[i][1].toFixed(2)} × ${x[1].toFixed(2)}
                = ${contribution2.toFixed(2)}</strong>
        </div>

        <div class="detail-row">
            <span>Bias</span>
            <strong>${b1[i].toFixed(2)}</strong>
        </div>

        <div class="detail-row">
            <span>Vor ReLU – z</span>
            <strong>${z.toFixed(2)}</strong>
        </div>

        <div class="detail-row result">
            <span>Nach ReLU – a</span>
            <strong>${a.toFixed(2)}</strong>
        </div>
    `;
}

function enableHiddenNeuronClick() {
    const hiddenNodes = document.querySelectorAll(
        ".hidden-nodes circle"
    );

    hiddenNodes.forEach((circle, index) => {
        circle.addEventListener("click", () => {
            selectedHiddenNeuron = index;
            updateNeuronDetails();
            highlightSelectedHiddenNeuron();
        });
    });
}
// Erste Berechnung beim Laden
updateNetwork();

enableHiddenNeuronClick();


function highlightSelectedHiddenNeuron() {
    // Hidden-Neuronen markieren
    document.querySelectorAll(".hidden-nodes circle")
        .forEach((circle, index) => {
            circle.classList.toggle(
                "selected",
                index === selectedHiddenNeuron
            );
        });

    // Zugehörige Eingangsverbindungen markieren
    document.querySelectorAll(
        ".input-hidden-connections line"
    ).forEach((line) => {
        const index = Number(line.dataset.hidden);

        line.classList.toggle(
            "selected",
            index === selectedHiddenNeuron
        );
    });
}


renderAdvancedParameters();
enableAdvancedParameterEditing();

document.getElementById("reset-parameters")
    .addEventListener("click", resetNetworkParameters);
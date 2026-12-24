
/* =========================================
   Kapitel 8 – Training Explorer
   ========================================= */

const INITIAL_SEED = 42;
const INITIAL_LR = 0.05;
const INPUT_SIZE = 2;
const HIDDEN_SIZE = 4;

let model;
let learningRate = INITIAL_LR;
let epoch = 0;
let history = [];
let autoInterval = null;
let selectedParameter = "W2-0";

/* =========================================
   1. Reproducible Random Numbers
   ========================================= */

function createRNG(seed) {
    let state = seed >>> 0;

    return function () {
        state = (state + 0x6D2B79F5) >>> 0;

        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function randomNormal(rng) {
    // Box-Muller transformation
    const u1 = Math.max(rng(), Number.MIN_VALUE);
    const u2 = rng();

    return Math.sqrt(-2 * Math.log(u1)) *
        Math.cos(2 * Math.PI * u2);
}

/* =========================================
   2. Weight Initialization
   ========================================= */

function initializeModel(seed = INITIAL_SEED) {
    const rng = createRNG(seed);

    // He Normal: std = sqrt(2 / fan_in)
    const heStd = Math.sqrt(2 / INPUT_SIZE);

    const W1 = Array.from({ length: HIDDEN_SIZE }, () =>
        Array.from({ length: INPUT_SIZE }, () =>
            randomNormal(rng) * heStd
        )
    );

    // Linear Output: Xavier-artige Initialisierung
    const outputStd = Math.sqrt(1 / HIDDEN_SIZE);

    const W2 = Array.from({ length: HIDDEN_SIZE }, () =>
        randomNormal(rng) * outputStd
    );

    return {
        W1,
        b1: Array(HIDDEN_SIZE).fill(0),
        W2,
        b2: 0
    };
}

/* =========================================
   3. Dataset
   ========================================= */

function createDataset() {
    const rng = createRNG(2026);
    const samples = [];

    for (let i = 0; i < 200; i++) {
        const x1 = rng() * 2 - 1;
        const x2 = rng() * 2 - 1;

        samples.push({
            x: [x1, x2],
            y: x1 + 2 * x2
        });
    }

    // Deterministische Durchmischung
    for (let i = samples.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));

        [samples[i], samples[j]] =
            [samples[j], samples[i]];
    }

    return {
        train: samples.slice(0, 120),
        validation: samples.slice(120, 160),
        test: samples.slice(160, 200)
    };
}

const dataset = createDataset();

/* =========================================
   4. Forward Pass
   ========================================= */

function relu(z) {
    return Math.max(0, z);
}

function forward(x) {
    const hiddenZ = model.W1.map((row, i) =>
        row.reduce(
            (sum, weight, j) => sum + weight * x[j],
            model.b1[i]
        )
    );

    const hiddenA = hiddenZ.map(relu);

    const prediction = model.W2.reduce(
        (sum, weight, i) =>
            sum + weight * hiddenA[i],
        model.b2
    );

    return {
        hiddenZ,
        hiddenA,
        prediction
    };
}

/* =========================================
   5. Loss Calculation
   ========================================= */

function calculateMSE(samples) {
    const total = samples.reduce((sum, sample) => {
        const prediction = forward(sample.x).prediction;
        return sum + (prediction - sample.y) ** 2;
    }, 0);

    return total / samples.length;
}

/* =========================================
   6. Backpropagation
   ========================================= */

function trainOneEpoch() {
    const dW1 = Array.from(
        { length: HIDDEN_SIZE },
        () => Array(INPUT_SIZE).fill(0)
    );

    const db1 = Array(HIDDEN_SIZE).fill(0);
    const dW2 = Array(HIDDEN_SIZE).fill(0);

    let db2 = 0;

    // Batch Gradient Descent
    for (const sample of dataset.train) {
        const result = forward(sample.x);
        const error = result.prediction - sample.y;

        // Ableitung des MSE nach der Vorhersage
        const dLoss_dPrediction = 2 * error;

        // Output Layer
        for (let i = 0; i < HIDDEN_SIZE; i++) {
            dW2[i] +=
                dLoss_dPrediction * result.hiddenA[i];
        }

        db2 += dLoss_dPrediction;

        // Hidden Layer
        for (let i = 0; i < HIDDEN_SIZE; i++) {
            const reluDerivative =
                result.hiddenZ[i] > 0 ? 1 : 0;

            const dHiddenZ =
                dLoss_dPrediction *
                model.W2[i] *
                reluDerivative;

            db1[i] += dHiddenZ;

            for (let j = 0; j < INPUT_SIZE; j++) {
                dW1[i][j] += dHiddenZ * sample.x[j];
            }
        }
    }

    // Durchschnittsgradient über alle Trainingsbeispiele
    const n = dataset.train.length;

    // Simultanes Update: Alle Gradienten wurden
    // vor dem Ändern der Parameter berechnet.
    for (let i = 0; i < HIDDEN_SIZE; i++) {
        for (let j = 0; j < INPUT_SIZE; j++) {
            model.W1[i][j] -=
                learningRate * dW1[i][j] / n;
        }

        model.b1[i] -= learningRate * db1[i] / n;
        model.W2[i] -= learningRate * dW2[i] / n;
    }

    model.b2 -= learningRate * db2 / n;

    epoch++;
    recordMetrics();
    updateDisplay();
    invalidateEvaluations();
}

/* =========================================
   7. Training History
   ========================================= */

function recordMetrics() {
    history.push({
        epoch,
        trainLoss: calculateMSE(dataset.train),
        valLoss: calculateMSE(dataset.validation)
    });
}

/* =========================================
   8. Loss Curve
   ========================================= */

function updateLossChart() {
    const left = 65;
    const right = 660;
    const top = 30;
    const bottom = 285;

    const maxEpoch = Math.max(10, epoch);

    const allLosses = history.flatMap(item =>
        [item.trainLoss, item.valLoss]
    );

    const maxLoss = Math.max(
        0.001,
        ...allLosses
    ) * 1.1;

    const scaleX = value =>
        left + (value / maxEpoch) * (right - left);

    const scaleY = value =>
        bottom - (value / maxLoss) * (bottom - top);

    function makePath(key) {
        return history.map((item, i) => {
            const x = scaleX(item.epoch);
            const y = scaleY(item[key]);

            return `${i === 0 ? "M" : "L"} ${x} ${y}`;
        }).join(" ");
    }

    document.getElementById("train-curve")
        .setAttribute("d", makePath("trainLoss"));

    document.getElementById("val-curve")
        .setAttribute("d", makePath("valLoss"));

    const ticks = [];

    for (let i = 0; i <= 5; i++) {
        const fraction = i / 5;

        ticks.push(`
            <text
                x="${scaleX(maxEpoch * fraction)}"
                y="307"
                class="axis-tick"
            >
                ${(maxEpoch * fraction).toFixed(0)}
            </text>

            <text
                x="46"
                y="${scaleY(maxLoss * fraction) + 4}"
                class="axis-tick"
                text-anchor="end"
            >
                ${(maxLoss * fraction).toFixed(2)}
            </text>
        `);
    }

    document.getElementById("chart-ticks")
        .innerHTML = ticks.join("");
}

/* =========================================
   9. UI Updates
   ========================================= */

function format(value) {
    return Number.isFinite(value)
        ? value.toFixed(4)
        : "–";
}

function updateDisplay() {
    const current = history.at(-1);

    document.getElementById("epoch-value").textContent =
        epoch;

    document.getElementById("train-loss").textContent =
        format(current.trainLoss);

    document.getElementById("val-loss").textContent =
        format(current.valLoss);

    document.getElementById("lr-display").textContent =
        format(learningRate);

    // Beispiel, das nicht für das Training verwendet wird
    const example = [0.5, -0.5];
    const target = -0.5;

    const prediction = forward(example).prediction;

    document.getElementById("prediction-value").textContent =
        format(prediction);

    document.getElementById("prediction-error").textContent =
        format(Math.abs(prediction - target));

    updateLossChart();
    updateDiagnostics();
    updateNetworkVisualization();
}


function updateDiagnostics() {
    const container = document.getElementById(
        "training-diagnostics"
    );

    const current = history.at(-1);
    const first = history[0];

    if (!Number.isFinite(current.trainLoss) ||
        !Number.isFinite(current.valLoss)) {
        container.textContent =
            "Training instabil: Loss ist nicht endlich.";
        return;
    }

    const bestValidation = history.reduce(
        (best, item) =>
            item.valLoss < best.valLoss ? item : best,
        history[0]
    );

    const validationGap =
        current.valLoss - current.trainLoss;

    const improvement =
        first.trainLoss - current.trainLoss;

    const previous = history.at(-2);

    let message = "Netzwerk initialisiert.";

    if (epoch > 0) {
        if (
            previous &&
            current.trainLoss > previous.trainLoss * 1.5
        ) {
            message =
                "Achtung: Der Trainingsfehler ist stark gestiegen.";
        } else if (
            epoch - bestValidation.epoch >= 10 &&
            current.valLoss > bestValidation.valLoss * 1.1
        ) {
            message =
                "Der Validierungsfehler liegt deutlich über seinem bisherigen Minimum. Mögliche Überanpassung.";
        } else if (improvement > 0) {
            message =
                "Das Netzwerk reduziert den Trainingsfehler.";
        } else {
            message =
                "Bisher keine Verbesserung gegenüber dem Start.";
        }
    }

    container.innerHTML = `
        <p class="diagnostic-message">${message}</p>

        <div class="diagnostic-row">
            <span>Bester Validation MSE</span>
            <strong>${format(bestValidation.valLoss)}</strong>
        </div>

        <div class="diagnostic-row">
            <span>Beste Validation-Epoche</span>
            <strong>${bestValidation.epoch}</strong>
        </div>

        <div class="diagnostic-row">
            <span>Aktueller Validation-Training-Gap</span>
            <strong>${format(validationGap)}</strong>
        </div>

        <div class="diagnostic-row">
            <span>Verbesserung Training-MSE seit Start</span>
            <strong>${format(improvement)}</strong>
        </div>
    `;
}


/* =========================================
   10. Training Controls
   ========================================= */

function setControlsDisabled(disabled) {
    document.getElementById("step-button").disabled = disabled;
    document.getElementById("auto-button").disabled = disabled;
    document.getElementById("learning-rate").disabled = disabled;
}

function stopAutomaticTraining() {
    if (autoInterval !== null) {
        clearInterval(autoInterval);
        autoInterval = null;
    }

    setControlsDisabled(false);
}

function resetTraining() {
    stopAutomaticTraining();

    model = initializeModel();

    learningRate = INITIAL_LR;
    epoch = 0;
    history = [];

    document.getElementById("learning-rate").value =
        INITIAL_LR;

    recordMetrics();
    invalidateEvaluations();
    updateDisplay();
}

function runAutomaticTraining() {
    if (autoInterval !== null) {
        return;
    }

    setControlsDisabled(true);

    let completed = 0;

    autoInterval = setInterval(() => {
        trainOneEpoch();
        completed++;

        if (
            completed >= 10 ||
            !Number.isFinite(history.at(-1).trainLoss)
        ) {
            stopAutomaticTraining();
        }
    }, 250);
}

/* =========================================
   11. Event Listeners
   ========================================= */

document.getElementById("step-button")
    .addEventListener("click", trainOneEpoch);

document.getElementById("auto-button")
    .addEventListener("click", runAutomaticTraining);

document.getElementById("reset-button")
    .addEventListener("click", resetTraining);

document.getElementById("learning-rate")
    .addEventListener("change", event => {
        const value = Number(event.target.value);

        if (
            event.target.value.trim() === "" ||
            !Number.isFinite(value) ||
            value < 0.0001 ||
            value > 1
        ) {
            event.target.value = learningRate;
            return;
        }

        learningRate = value;
        updateDisplay();
    });


/* =========================================
   13. Gradient Analysis
   ========================================= */

function calculateBatchGradients() {
    const dW1 = Array.from(
        { length: HIDDEN_SIZE },
        () => Array(INPUT_SIZE).fill(0)
    );

    const db1 = Array(HIDDEN_SIZE).fill(0);
    const dW2 = Array(HIDDEN_SIZE).fill(0);
    let db2 = 0;

    for (const sample of dataset.train) {
        const result = forward(sample.x);
        const error = result.prediction - sample.y;
        const dPrediction = 2 * error;

        for (let i = 0; i < HIDDEN_SIZE; i++) {
            dW2[i] += dPrediction * result.hiddenA[i];
        }

        db2 += dPrediction;

        for (let i = 0; i < HIDDEN_SIZE; i++) {
            const reluGradient =
                result.hiddenZ[i] > 0 ? 1 : 0;

            const dZ =
                dPrediction * model.W2[i] * reluGradient;

            db1[i] += dZ;

            for (let j = 0; j < INPUT_SIZE; j++) {
                dW1[i][j] += dZ * sample.x[j];
            }
        }
    }

    const n = dataset.train.length;

    return {
        dW1: dW1.map(row => row.map(v => v / n)),
        db1: db1.map(v => v / n),
        dW2: dW2.map(v => v / n),
        db2: db2 / n
    };
}

function getParameterEntries() {
    const g = calculateBatchGradients();
    const entries = [];

    // Hidden Layer: 8 Gewichte
    for (let i = 0; i < HIDDEN_SIZE; i++) {
        for (let j = 0; j < INPUT_SIZE; j++) {
            entries.push({
                id: `W1-${i}-${j}`,
                label: `W¹[${i + 1}, ${j + 1}]`,
                get: () => model.W1[i][j],
                set: value => model.W1[i][j] = value,
                gradient: g.dW1[i][j]
            });
        }
    }

    // Hidden Layer: 4 Biases
    for (let i = 0; i < HIDDEN_SIZE; i++) {
        entries.push({
            id: `b1-${i}`,
            label: `b¹[${i + 1}]`,
            get: () => model.b1[i],
            set: value => model.b1[i] = value,
            gradient: g.db1[i]
        });
    }

    // Output Layer: 4 Gewichte
    for (let i = 0; i < HIDDEN_SIZE; i++) {
        entries.push({
            id: `W2-${i}`,
            label: `W²[1, ${i + 1}]`,
            get: () => model.W2[i],
            set: value => model.W2[i] = value,
            gradient: g.dW2[i]
        });
    }

    // Output Layer: 1 Bias
    entries.push({
        id: "b2",
        label: "b²",
        get: () => model.b2,
        set: value => model.b2 = value,
        gradient: g.db2
    });

    return entries;
}


/* =========================================
   14. Interactive Network
   ========================================= */

let INSPECTION_X = [0.5, -0.5];

function createNetworkDiagram() {
    const svg = document.getElementById("training-network-svg");
    const inputY = [105, 245];
    const hiddenY = [45, 125, 205, 285];

    let html = "";

    // Input → Hidden: 8 Gewichte
    for (let j = 0; j < INPUT_SIZE; j++) {
        for (let i = 0; i < HIDDEN_SIZE; i++) {
            const id = `W1-${i}-${j}`;

            html += `
                <line class="network-edge"
                    data-parameter="${id}"
                    x1="120" y1="${inputY[j]}"
                    x2="350" y2="${hiddenY[i]}"/>
                <line class="edge-hit"
                    data-parameter="${id}"
                    x1="120" y1="${inputY[j]}"
                    x2="350" y2="${hiddenY[i]}"/>
            `;
        }
    }

    // Hidden → Output: 4 Gewichte
    for (let i = 0; i < HIDDEN_SIZE; i++) {
        const id = `W2-${i}`;

        html += `
            <line class="network-edge"
                data-parameter="${id}"
                x1="350" y1="${hiddenY[i]}"
                x2="570" y2="170"/>
            <line class="edge-hit"
                data-parameter="${id}"
                x1="350" y1="${hiddenY[i]}"
                x2="570" y2="170"/>
        `;
    }

    // Input-Neuronen
    inputY.forEach((y, j) => {
        html += `
            <g class="network-node input"
               data-inspect="x-${j}">
                <circle cx="120" cy="${y}" r="35"/>
                <text class="node-title"
                      x="120" y="${y - 5}">x${j + 1}</text>
                <text class="node-value"
                      id="network-input-${j}"
                      x="120" y="${y + 16}">–</text>
            </g>
        `;
    });

    // Hidden-Neuronen
    hiddenY.forEach((y, i) => {
        html += `
            <g class="network-node hidden"
               data-inspect="h-${i}"
               id="network-hidden-${i}">
                <circle cx="350" cy="${y}" r="33"/>
                <text class="node-title"
                      x="350" y="${y - 5}">h${i + 1}</text>
                <text class="node-value"
                      id="network-activation-${i}"
                      x="350" y="${y + 16}">–</text>
            </g>
        `;
    });

    // Output-Neuron
    html += `
        <g class="network-node output"
           data-inspect="output">
            <circle cx="590" cy="170" r="39"/>
            <text class="node-title"
                  x="590" y="165">ŷ</text>
            <text class="node-value"
                  id="network-output-value"
                  x="590" y="186">–</text>
        </g>

        <text class="network-label"
              x="120" y="340">Input Layer</text>
        <text class="network-label"
              x="350" y="340">Hidden Layer</text>
        <text class="network-label"
              x="590" y="340">Output Layer</text>
    `;

    svg.innerHTML = html;

    svg.querySelectorAll("[data-parameter]").forEach(el => {
        el.addEventListener("click", () => {
            selectParameter(el.dataset.parameter);
        });
    });

    svg.querySelectorAll("[data-inspect]").forEach(el => {
        el.addEventListener("click", () => {
            selectParameter(el.dataset.inspect);
        });
    });
}

function initializeParameterSelect() {
    const select = document.getElementById("parameter-select");

    const weightOptions = getParameterEntries()
        .map(entry =>
            `<option value="${entry.id}">${entry.label}</option>`
        ).join("");

    const nodeOptions = [
        ...INSPECTION_X.map((_, j) =>
            `<option value="x-${j}">Input ${j + 1}</option>`
        ),
        ...Array.from({ length: HIDDEN_SIZE }, (_, i) =>
            `<option value="h-${i}">Hidden-Neuron ${i + 1}</option>`
        ),
        `<option value="output">Output ŷ</option>`
    ].join("");

    select.innerHTML = weightOptions + nodeOptions;
    select.value = selectedParameter;

    select.addEventListener("change", event => {
        selectParameter(event.target.value);
    });
}

function selectParameter(id) {
    selectedParameter = id;

    document.getElementById("parameter-select").value = id;

    updateNetworkVisualization();
}

function updateNetworkVisualization() {
    const result = forward(INSPECTION_X);

    INSPECTION_X.forEach((value, j) => {
        document.getElementById(`network-input-${j}`)
            .textContent = value.toFixed(2);
    });

    result.hiddenA.forEach((value, i) => {
        document.getElementById(`network-activation-${i}`)
            .textContent = value.toFixed(2);

        document.getElementById(`network-hidden-${i}`)
            .classList.toggle("inactive", value === 0);
    });

    document.getElementById("network-output-value")
        .textContent = result.prediction.toFixed(2);

    document.querySelectorAll(".network-edge").forEach(line => {
        line.classList.toggle(
            "selected",
            line.dataset.parameter === selectedParameter
        );
    });

    document.querySelectorAll(".network-node").forEach(node => {
        node.classList.toggle(
            "selected",
            node.dataset.inspect === selectedParameter
        );
    });

    const container =
        document.getElementById("parameter-inspector");

    const entry = getParameterEntries().find(
        item => item.id === selectedParameter
    );

    // Gewichts- oder Bias-Inspector
    if (entry) {
        container.innerHTML = `
            <h3>${entry.label}</h3>

            <div class="inspector-metrics">
                <div class="inspector-metric">
                    <span>Parameterwert</span>
                    <strong>${format(entry.get())}</strong>
                </div>
                <div class="inspector-metric">
                    <span>Batch-Gradient</span>
                    <strong>${format(entry.gradient)}</strong>
                </div>
                <div class="inspector-metric">
                    <span>Nächster Wert</span>
                    <strong>
                        ${format(
                            entry.get() - learningRate * entry.gradient
                        )}
                    </strong>
                </div>
            </div>
            <p class="inspector-note">
                Nächster Wert bei einem Batch-Gradient-Descent-Schritt.
            </p>
        `;
        return;
    }

    // Neuronen-Inspector
    let title = "";
    let metrics = [];

    if (selectedParameter.startsWith("x-")) {
        const j = Number(selectedParameter.split("-")[1]);
        title = `Input ${j + 1}`;
        metrics = [["Eingabewert", INSPECTION_X[j]]];

    } else if (selectedParameter.startsWith("h-")) {
        const i = Number(selectedParameter.split("-")[1]);
        title = `Hidden-Neuron ${i + 1}`;
        metrics = [
            ["Vor ReLU", result.hiddenZ[i]],
            ["Nach ReLU", result.hiddenA[i]],
            ["Bias", model.b1[i]]
        ];

    } else if (selectedParameter === "output") {
        title = "Output-Neuron";
        metrics = [
            ["Vorhersage", result.prediction],
            ["Zielwert", -0.5],
            ["Fehler", result.prediction + 0.5]
        ];
    }

    container.innerHTML = `
        <h3>${title}</h3>
        <div class="inspector-metrics">
            ${metrics.map(([label, value]) => `
                <div class="inspector-metric">
                    <span>${label}</span>
                    <strong>${format(value)}</strong>
                </div>
            `).join("")}
        </div>
    `;
}


/* =========================================
   15. Test Evaluation
   ========================================= */

function evaluateTestDataset() {
    const testMSE = calculateMSE(dataset.test);

    const testMAE = dataset.test.reduce((sum, sample) => {
        const prediction = forward(sample.x).prediction;
        return sum + Math.abs(prediction - sample.y);
    }, 0) / dataset.test.length;

    document.getElementById("test-loss")
        .textContent = format(testMSE);

    document.getElementById("test-mae")
        .textContent = format(testMAE);
}


/* =========================================
   16. Gradient Checking
   ========================================= */

function runGradientCheck() {
    const epsilon = 1e-5;
    const entries = getParameterEntries();
    const results = [];

    for (const entry of entries) {
        const original = entry.get();

        let lossPlus;
        let lossMinus;

        try {
            entry.set(original + epsilon);
            lossPlus = calculateMSE(dataset.train);

            entry.set(original - epsilon);
            lossMinus = calculateMSE(dataset.train);
        } finally {
            entry.set(original);
        }

        const numerical =
            (lossPlus - lossMinus) / (2 * epsilon);

        const difference =
            Math.abs(entry.gradient - numerical);

        results.push({
            parameter: entry.label,
            analytic: entry.gradient,
            numerical,
            difference,
            passed: Number.isFinite(difference) &&
                difference < 1e-6
        });
    }

    const passed = results.every(item => item.passed);

    const status = document.getElementById("gradient-status");

    status.textContent = passed ? "PASSED" : "FAILED";
    status.className = passed
        ? "gradient-pass"
        : "gradient-fail";

    document.getElementById("gradient-check-details")
        .innerHTML = `
            <details>
                <summary>
                    Alle ${results.length} Parameter anzeigen
                </summary>

                <div class="gradient-table-wrap">
                    <table class="gradient-table">
                        <thead>
                            <tr>
                                <th>Parameter</th>
                                <th>Analytisch</th>
                                <th>Numerisch</th>
                                <th>Differenz</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${results.map(item => `
                                <tr>
                                    <td>${item.parameter}</td>
                                    <td>${format(item.analytic)}</td>
                                    <td>${format(item.numerical)}</td>
                                    <td>
                                        ${item.difference.toExponential(2)}
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </details>
        `;

    console.table(results);
    console.log("Gradient Check:", passed ? "PASSED" : "FAILED");
}

function invalidateEvaluations() {
    document.getElementById("test-loss").textContent = "–";
    document.getElementById("test-mae").textContent = "–";

    const status = document.getElementById("gradient-status");
    status.textContent = "Nicht geprüft";
    status.className = "";

    document.getElementById("gradient-check-details")
        .innerHTML = "";
}


document.getElementById("test-button")
    .addEventListener("click", evaluateTestDataset);

document.getElementById("gradient-check-button")
    .addEventListener("click", runGradientCheck);


function enableNetworkInputs() {
    const input1 = document.getElementById("inspect-x1");
    const input2 = document.getElementById("inspect-x2");

    function updateInspectionInput() {
        if (
            input1.value.trim() === "" ||
            input2.value.trim() === ""
        ) {
            return;
        }

        const values = [
            Number(input1.value),
            Number(input2.value)
        ];

        if (!values.every(Number.isFinite)) {
            return;
        }

        INSPECTION_X = values;
        updateNetworkVisualization();
    }

    input1.addEventListener("input", updateInspectionInput);
    input2.addEventListener("input", updateInspectionInput);
}

/* =========================================
   12. Start
   ========================================= */

model = initializeModel();

initializeParameterSelect();
createNetworkDiagram();
enableNetworkInputs();
resetTraining();

console.log("Dataset:", dataset);
console.log("Initial model:", model);
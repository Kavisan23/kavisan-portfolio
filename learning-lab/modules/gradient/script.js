
/* =========================================
   Kapitel 6 – Gradient Descent Explorer
   ========================================= */

// Unser einfaches Modell:
// x = 1, y = 3, prediction = w * x
const x = 1;
const target = 3;

const initialWeight = -2;
const initialLearningRate = 0.1;

let weight = initialWeight;
let learningRate = initialLearningRate;
let stepCount = 0;
let weightHistory = [initialWeight];
let autoInterval = null;

/* =========================================
   1. Mathematical Functions
   ========================================= */

function predict(w) {
    return w * x;
}

function calculateLoss(w) {
    const error = predict(w) - target;
    return error ** 2;
}

function calculateGradient(w) {
    // dL/dw = 2 * (wx - y) * x
    return 2 * (predict(w) - target) * x;
}


/* =========================================
   2. Update Display
   ========================================= */


function updateTrainingPath(scaleX, scaleY) {
    const path = document.getElementById("training-path");
    const pointsContainer = document.getElementById("training-points");

    const coordinates = weightHistory.map(w => {
        return `${scaleX(w)},${scaleY(calculateLoss(w))}`;
    });

    path.setAttribute("points", coordinates.join(" "));

    pointsContainer.innerHTML = weightHistory
        .slice(0, -1)
        .map(w => `
            <circle
                cx="${scaleX(w)}"
                cy="${scaleY(calculateLoss(w))}"
                r="4"
                class="history-point"
            />
        `)
        .join("");
}

function getChartRange() {
    // Minimum und sämtliche bisherigen Gewichte berücksichtigen
    const values = [...weightHistory, weight, target];

    const minWeight = Math.min(...values);
    const maxWeight = Math.max(...values);

    // Symmetrischen Bereich um das Minimum festlegen
    const distance = Math.max(
        5.5,
        target - minWeight,
        maxWeight - target
    );

    // Etwas Abstand zum Diagrammrand
    const padding = distance * 0.15;
    const radius = distance + padding;

    return {
        xMin: target - radius,
        xMax: target + radius,
        yMax: radius ** 2
    };
}

function updateLossChart() {
    const left = 70;
    const right = 650;
    const top = 40;
    const bottom = 300;

    // Fester Startbereich für unsere erste Version
    const { xMin, xMax, yMax } = getChartRange();   

    // Mathematische Werte in SVG-Koordinaten umrechnen
    const scaleX = (w) =>
        left + ((w - xMin) / (xMax - xMin)) * (right - left);

    const scaleY = (loss) =>
        bottom - (loss / yMax) * (bottom - top);

    // Loss-Kurve zeichnen
    const points = [];

    for (let i = 0; i <= 200; i++) {
        const w = xMin + (i / 200) * (xMax - xMin);
        const loss = calculateLoss(w);

        points.push(
            `${i === 0 ? "M" : "L"} ${scaleX(w)} ${scaleY(loss)}`
        );
    }

    document.getElementById("loss-curve")
        .setAttribute("d", points.join(" "));

    // Aktuelles Gewicht markieren
    const point = document.getElementById("weight-point");

    point.setAttribute("cx", scaleX(weight));
    point.setAttribute("cy", scaleY(calculateLoss(weight)));

    // Achsenwerte
    const xTicks = [];
    const yTicks = [];

    for (let i = 0; i <= 5; i++) {
        const ratio = i / 5;

        const xValue = xMin + ratio * (xMax - xMin);
        const x = left + ratio * (right - left);

        xTicks.push(`
            <text x="${x}" y="322" class="axis-tick">
                ${xValue.toFixed(1)}
            </text>
        `);

        const yValue = ratio * yMax;
        const y = bottom - ratio * (bottom - top);

        yTicks.push(`
            <text x="52" y="${y + 5}" class="axis-tick">
                ${yValue.toFixed(1)}
            </text>
        `);
    }

    document.getElementById("x-axis-ticks")
        .innerHTML = xTicks.join("");

    document.getElementById("y-axis-ticks")
        .innerHTML = yTicks.join("");

    updateTrainingPath(scaleX, scaleY);
}


function updateCalculationBreakdown() {
    const container = document.getElementById("calculation-steps");

    const prediction = predict(weight);
    const error = prediction - target;
    const loss = calculateLoss(weight);
    const gradient = calculateGradient(weight);

    const change = -learningRate * gradient;
    const nextWeight = weight + change;

    container.innerHTML = `
        <div class="calculation-row">
            <span>1. Vorhersage ŷ = w × x</span>
            <strong>
                ${weight.toFixed(4)} × ${x.toFixed(2)}
                = ${prediction.toFixed(4)}
            </strong>
        </div>

        <div class="calculation-row">
            <span>2. Loss L = (ŷ − y)²</span>
            <strong>
                (${prediction.toFixed(4)} − ${target.toFixed(2)})²
                = ${loss.toFixed(4)}
            </strong>
        </div>

        <div class="calculation-row">
            <span>3. Gradient dL/dw</span>
            <strong>${gradient.toFixed(4)}</strong>
        </div>

        <div class="calculation-row">
            <span>4. Gewichtsänderung −η × Gradient</span>
            <strong>
                −${learningRate.toFixed(4)} ×
                (${gradient.toFixed(4)})
                = ${change.toFixed(4)}
            </strong>
        </div>

        <div class="calculation-row result">
            <span>Nächstes Gewicht w</span>
            <strong>${nextWeight.toFixed(4)}</strong>
        </div>
    `;
}

function updateDisplay() {
    document.getElementById("current-weight")
        .textContent = weight.toFixed(4);

    document.getElementById("current-gradient")
        .textContent = calculateGradient(weight).toFixed(4);

    document.getElementById("current-loss")
        .textContent = calculateLoss(weight).toFixed(4);

    document.getElementById("step-count")
        .textContent = stepCount;

    document.getElementById("weight-input").value = 
        Number(weight.toFixed(6));

    updateLossChart();
    updateCalculationBreakdown();
}


/* =========================================
   3. Gradient Descent Step
   ========================================= */

function gradientDescentStep() {
    const gradient = calculateGradient(weight);

    // Update Rule: w_new = w - learningRate * gradient
    weight = weight - learningRate * gradient;

    stepCount++;
    updateDisplay();
    weightHistory.push(weight);
}


/* =========================================
   4. Reset
   ========================================= */

function resetTraining() {
    if (autoInterval !== null) {
        clearInterval(autoInterval);
        autoInterval = null;
    }
    weight = initialWeight;
    learningRate = initialLearningRate;
    stepCount = 0;
    weightHistory = [initialWeight];

    document.getElementById("learning-rate").value =
        initialLearningRate;

    updateDisplay();

    setTrainingControlsDisabled(false);
}

document.getElementById("learning-rate")
    .addEventListener("change", (event) => {
        const value = Number(event.target.value);

        if (
            event.target.value.trim() === "" ||
            !Number.isFinite(value) ||
            value <= 0 ||
            value > 2
        ) {
            event.target.value = learningRate;
            return;
        }

        learningRate = value;
        event.target.value = learningRate;

        updateCalculationBreakdown();
    });

function setTrainingControlsDisabled(disabled) {
    document.getElementById("step-button").disabled = disabled;
    document.getElementById("weight-input").disabled = disabled;
    document.getElementById("learning-rate").disabled = disabled;
    document.getElementById("auto-button").disabled = disabled;
}

function runAutomaticTraining() {
    if (autoInterval !== null) {
        return;
    }

    let completedSteps = 0;

    setTrainingControlsDisabled(true);

    autoInterval = setInterval(() => {
        gradientDescentStep();
        completedSteps++;

        if (completedSteps >= 10) {
            clearInterval(autoInterval);
            autoInterval = null;

            setTrainingControlsDisabled(false);
        }
    }, 400);
}
/* =========================================
   5. Event Listeners
   ========================================= */

document.getElementById("step-button")
    .addEventListener("click", gradientDescentStep);

document.getElementById("reset-button")
    .addEventListener("click", resetTraining);

document.getElementById("weight-input")
    .addEventListener("change", (event) => {
        const value = Number(event.target.value);

        if (
            event.target.value.trim() === "" ||
            !Number.isFinite(value)
        ) {
            updateDisplay();
            return;
        }

        weight = value;
        weightHistory = [weight];
        stepCount = 0;
        updateDisplay();
    });

document.getElementById("learning-rate")
    .addEventListener("change", (event) => {
        const value = Number(event.target.value);

        if (
            event.target.value.trim() === "" ||
            !Number.isFinite(value) ||
            value <= 0 ||
            value > 1
        ) {
            event.target.value = learningRate;
            return;
        }

        learningRate = value;
        event.target.value = learningRate;
    });

    document.getElementById("auto-button")
        .addEventListener("click", runAutomaticTraining);

/* =========================================
   6. Initial Display
   ========================================= */

updateDisplay();


/* =========================================
   Kapitel 5 – Loss Function Explorer
   ========================================= */


/* =========================================
   1. Loss Functions
   ========================================= */

// Squared Error
function squaredError(target, prediction) {
    const error = prediction - target;
    return error ** 2;
}

// Absolute Error
function absoluteError(target, prediction) {
    const error = prediction - target;
    return Math.abs(error);
}

// Huber Loss mit delta = 1
function huberLoss(target, prediction, delta = 1) {
    const error = Math.abs(prediction - target);

    if (error <= delta) {
        return 0.5 * error ** 2;
    }

    return delta * (error - 0.5 * delta);
}

// Ausgewählte Loss-Funktion
function calculateLoss(target, prediction, type) {
    switch (type) {
        case "mse":
            return squaredError(target, prediction);

        case "mae":
            return absoluteError(target, prediction);

        case "huber":
            return huberLoss(target, prediction);

        default:
            return NaN;
    }
}


/* =========================================
   2. Calculation Breakdown
   ========================================= */

function updateCalculationBreakdown(
    target,
    prediction,
    type,
    loss
) {
    const container =
        document.getElementById("calculation-steps");

    const error = prediction - target;
    const absoluteErrorValue = Math.abs(error);

    let calculation = "";

    if (type === "mse") {
        calculation =
            `(${error.toFixed(2)})² = ${loss.toFixed(2)}`;
    }

    if (type === "mae") {
        calculation =
            `|${error.toFixed(2)}| = ${loss.toFixed(2)}`;
    }

    if (type === "huber") {
        if (absoluteErrorValue <= 1) {
            calculation =
                `0.5 × (${error.toFixed(2)})² = ${loss.toFixed(2)}`;
        } else {
            calculation =
                `1 × (${absoluteErrorValue.toFixed(2)} − 0.5) = ${loss.toFixed(2)}`;
        }
    }

    container.innerHTML = `
        <div class="calculation-row">
            <span>1. Zielwert y</span>
            <strong>${target.toFixed(2)}</strong>
        </div>

        <div class="calculation-row">
            <span>2. Vorhersage ŷ</span>
            <strong>${prediction.toFixed(2)}</strong>
        </div>

        <div class="calculation-row">
            <span>3. Vorhersagefehler ŷ − y</span>
            <strong>${error.toFixed(2)}</strong>
        </div>

        <div class="calculation-row">
            <span>4. Loss-Berechnung</span>
            <strong>${calculation}</strong>
        </div>

        <div class="calculation-row result">
            <span>Loss</span>
            <strong>${loss.toFixed(4)}</strong>
        </div>
    `;
}


/* =========================================
   3. Loss Function Description
   ========================================= */

function updateLossDescription(type) {
    const container =
        document.getElementById("loss-description");

    const descriptions = {
        mse: {
            title: "Squared Error / MSE",
            formula: "L = (ŷ − y)²",
            text:
                "Der Vorhersagefehler wird quadriert. " +
                "Dadurch werden grosse Abweichungen " +
                "besonders stark bestraft."
        },

        mae: {
            title: "Mean Absolute Error (MAE)",
            formula: "L = |ŷ − y|",
            text:
                "Der absolute Vorhersagefehler wird " +
                "gemessen. Der Loss wächst linear " +
                "mit der Grösse der Abweichung."
        },

        huber: {
            title: "Huber Loss",
            formula: "Quadratisch für |e| ≤ 1, sonst linear",
            text:
                "Kleine Fehler werden quadratisch " +
                "behandelt, grosse Fehler linear. " +
                "Dadurch reagiert die Funktion weniger " +
                "empfindlich auf Ausreisser als MSE."
        }
    };

    const description = descriptions[type];

    if (!description) {
        container.textContent = "";
        return;
    }

    container.innerHTML = `
        <h3>${description.title}</h3>
        <p class="loss-formula">${description.formula}</p>
        <p>${description.text}</p>
    `;
}


/* =========================================
   4. Dynamic Chart Configuration
   ========================================= */

// Gemeinsamer sichtbarer Bereich
function getChartRange(target, prediction) {
    const distance = Math.max(
        5,
        Math.abs(prediction - target) * 1.2
    );

    return {
        xMin: target - distance,
        xMax: target + distance
    };
}

// Gemeinsame Konfiguration für alle Diagrammelemente
function getChartConfig(target, prediction, type) {
    const left = 70;
    const right = 650;
    const top = 40;
    const bottom = 300;

    const { xMin, xMax } =
        getChartRange(target, prediction);

    // Maximaler Loss an den Bereichsgrenzen
    const yMax = Math.max(
        calculateLoss(target, xMin, type),
        calculateLoss(target, xMax, type),
        0.01
    );

    // X: Mathematischer Wert -> SVG-Koordinate
    const scaleX = (value) =>
        left +
        ((value - xMin) / (xMax - xMin)) *
        (right - left);

    // Y: Loss-Wert -> SVG-Koordinate
    const scaleY = (loss) =>
        bottom -
        (loss / yMax) *
        (bottom - top);

    return {
        left,
        right,
        top,
        bottom,
        xMin,
        xMax,
        yMax,
        scaleX,
        scaleY
    };
}


/* =========================================
   5. Draw Loss Curve
   ========================================= */

function drawLossCurve(target, type, config) {
    const curve =
        document.getElementById("loss-curve");

    const { xMin, xMax, scaleX, scaleY } = config;

    const points = [];

    // 201 Punkte auf der Kurve berechnen
    for (let i = 0; i <= 200; i++) {
        const prediction =
            xMin + (i / 200) * (xMax - xMin);

        const loss =
            calculateLoss(target, prediction, type);

        const x = scaleX(prediction);
        const y = scaleY(loss);

        points.push(
            `${i === 0 ? "M" : "L"} ${x} ${y}`
        );
    }

    // SVG-Pfad aktualisieren
    curve.setAttribute("d", points.join(" "));
}


/* =========================================
   6. Current Prediction Point
   ========================================= */

function updatePredictionPoint(
    target,
    prediction,
    type,
    config
) {
    const point =
        document.getElementById("prediction-point");

    const loss =
        calculateLoss(target, prediction, type);

    const x = config.scaleX(prediction);
    const y = config.scaleY(loss);

    point.setAttribute("cx", x);
    point.setAttribute("cy", y);

    // Der dynamische Bereich umfasst die Vorhersage
    point.style.display = "block";
}


/* =========================================
   7. Axis Labels
   ========================================= */

function updateAxisTicks(config) {
    const xContainer =
        document.getElementById("x-axis-ticks");

    const yContainer =
        document.getElementById("y-axis-ticks");

    const {
        left,
        right,
        top,
        bottom,
        xMin,
        xMax,
        yMax
    } = config;

    // Horizontale Achse
    const xTicks = [];

    for (let i = 0; i <= 5; i++) {
        const ratio = i / 5;

        const value =
            xMin + ratio * (xMax - xMin);

        const x =
            left + ratio * (right - left);

        xTicks.push(`
            <text
                x="${x}"
                y="322"
                class="axis-tick"
            >
                ${value.toFixed(1)}
            </text>
        `);
    }

    xContainer.innerHTML = xTicks.join("");

    // Vertikale Achse
    const yTicks = [];

    for (let i = 0; i <= 5; i++) {
        const ratio = i / 5;

        const value = ratio * yMax;

        const y =
            bottom - ratio * (bottom - top);

        yTicks.push(`
            <text
                x="52"
                y="${y + 5}"
                class="axis-tick"
            >
                ${value.toFixed(1)}
            </text>
        `);
    }

    yContainer.innerHTML = yTicks.join("");
}


/* =========================================
   8. Main Update Function
   ========================================= */

function updateLoss() {
    const targetInput =
        document.getElementById("target-value");

    const predictionInput =
        document.getElementById("prediction-value");

    const lossSelect =
        document.getElementById("loss-function");

    // Leere Eingaben ignorieren
    if (
        targetInput.value.trim() === "" ||
        predictionInput.value.trim() === ""
    ) {
        return;
    }

    const target = Number(targetInput.value);
    const prediction = Number(predictionInput.value);
    const type = lossSelect.value;

    // Nur gültige Zahlen verarbeiten
    if (
        !Number.isFinite(target) ||
        !Number.isFinite(prediction)
    ) {
        return;
    }

    // Loss berechnen
    const loss = calculateLoss(
        target,
        prediction,
        type
    );

    // Darstellung auf endliche Berechnungen begrenzen
    if (!Number.isFinite(loss)) {
        return;
    }

    // Gemeinsame Diagrammkonfiguration
    const config = getChartConfig(
        target,
        prediction,
        type
    );

    if (
        !Number.isFinite(config.xMin) ||
        !Number.isFinite(config.xMax) ||
        !Number.isFinite(config.yMax) ||
        config.xMin === config.xMax
    ) {
        return;
    }

    // Berechnung darstellen
    updateCalculationBreakdown(
        target,
        prediction,
        type,
        loss
    );

    // Loss-Funktion erklären
    updateLossDescription(type);

    // Kurve zeichnen
    drawLossCurve(
        target,
        type,
        config
    );

    // Vorhersagepunkt aktualisieren
    updatePredictionPoint(
        target,
        prediction,
        type,
        config
    );

    // Achsenwerte aktualisieren
    updateAxisTicks(config);

    // Debug-Ausgabe
    console.log("Zielwert:", target);
    console.log("Vorhersage:", prediction);
    console.log("Loss-Funktion:", type);
    console.log("Loss:", loss.toFixed(4));
}


/* =========================================
   9. Event Listeners
   ========================================= */

document.getElementById("target-value")
    .addEventListener("input", updateLoss);

document.getElementById("prediction-value")
    .addEventListener("input", updateLoss);

document.getElementById("loss-function")
    .addEventListener("change", updateLoss);


/* =========================================
   10. Initial Calculation
   ========================================= */

updateLoss();

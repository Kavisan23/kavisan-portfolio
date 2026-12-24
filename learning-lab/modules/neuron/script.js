
/* =========================================
   Digital Playground – Single Neuron
   ========================================= */

const parameters = ["x1", "x2", "w1", "w2", "bias"];

const defaults = {
    x1: 2,
    x2: 3,
    w1: 0.5,
    w2: -0.3,
    bias: 0.2
};

const calculation = document.getElementById("calculation-steps");

// =========================================
// 1. Hilfsfunktionen
// =========================================

function getParameterValue(parameter) {
    const input = document.getElementById(`${parameter}-value`);

    if (input.value.trim() === "" || !input.checkValidity()) {
        return NaN;
    }

    return Number(input.value);
}

function formatValue(value, decimals = 2) {
    if (!Number.isFinite(value)) {
        return "–";
    }

    const rounded = Number(value.toFixed(decimals));

    return rounded.toFixed(decimals);
}

// =========================================
// 2. Neuron berechnen
// =========================================

function calculateNeuron() {
    const values = parameters.map(getParameterValue);

    const [x1, x2, w1, w2, bias] = values;

    if (!values.every(Number.isFinite)) {
        calculation.textContent = "Bitte gültige Zahlen eingeben.";
        calculation.classList.add("error");

        document.getElementById("svg-z").textContent = "–";
        document.getElementById("svg-output").textContent = "–";

        return;
    }

    // Gewichtete Beiträge
    const contribution1 = w1 * x1;
    const contribution2 = w2 * x2;


function getConnectionColor(contribution) {
    if (contribution > 0) return "#007aff"; // Positiv: Blau
    if (contribution < 0) return "#f50b0b"; // Negativ: Orange
    return "#b7bdc7";                      // Null: Grau
}

document.getElementById("connection-w1")
    .style.stroke = getConnectionColor(contribution1);

document.getElementById("connection-w2")
    .style.stroke = getConnectionColor(contribution2);

    
    // Gewichtete Summe + Bias
    const z = contribution1 + contribution2 + bias;

    if (!Number.isFinite(z)) {
        calculation.textContent = "Das Ergebnis liegt ausserhalb des darstellbaren Zahlenbereichs.";
        calculation.classList.add("error");
        return;
    }

    calculation.classList.remove("error");

    // =====================================
    // 3. SVG aktualisieren
    // =====================================

    document.getElementById("svg-x1").textContent = formatValue(x1, 1);
    document.getElementById("svg-x2").textContent = formatValue(x2, 1);

    document.getElementById("svg-w1").textContent = `w₁ = ${formatValue(w1, 2)}`;
    document.getElementById("svg-w2").textContent = `w₂ = ${formatValue(w2, 2)}`;
    document.getElementById("svg-bias").textContent = `b = ${formatValue(bias, 2)}`;

    document.getElementById("svg-z").textContent = formatValue(z);
    document.getElementById("svg-output").textContent = formatValue(z);

    // =====================================
    // 4. Rechenweg anzeigen
    // =====================================
    const weightedSum = contribution1 + contribution2;

    calculation.innerHTML = `
        <div class="calculation-row">
            <span>1. Gewichteter Beitrag w₁ × x₁</span>
            <strong>${formatValue(contribution1)}</strong>
        </div>

        <div class="calculation-row">
            <span>2. Gewichteter Beitrag w₂ × x₂</span>
            <strong>${formatValue(contribution2)}</strong>
        </div>

        <div class="calculation-row subtotal">
            <span>3. Gewichtete Summe</span>
            <strong>${formatValue(weightedSum)}</strong>
        </div>

        <div class="calculation-row">
            <span>4. Bias addieren</span>
            <strong>${formatValue(bias)}</strong>
        </div>

        <div class="calculation-row result">
            <span>Ergebnis z</span>
            <strong>${formatValue(z)}</strong>
        </div>
    `;
}
// =========================================
// 5. Regler und Zahlenfelder verbinden
// =========================================

parameters.forEach((parameter) => {
    const slider = document.getElementById(parameter);
    const input = document.getElementById(`${parameter}-value`);

    // Regler → Zahlenfeld
    slider.addEventListener("input", () => {
        input.value = slider.value;
        calculateNeuron();
    });

    // Zahlenfeld → Regler
    input.addEventListener("input", () => {
        const value = getParameterValue(parameter);

        if (Number.isFinite(value)) {
            const min = Number(slider.min);
            const max = Number(slider.max);

            slider.value = Math.max(min, Math.min(max, value));
        }

        calculateNeuron();
    });
});

// =========================================
// 6. Werte zurücksetzen
// =========================================

document.getElementById("reset-button").addEventListener("click", () => {
    parameters.forEach((parameter) => {
        const slider = document.getElementById(parameter);
        const input = document.getElementById(`${parameter}-value`);

        slider.value = defaults[parameter];
        input.value = defaults[parameter];
    });

    calculateNeuron();
});

// =========================================
// 7. Initialisierung
// =========================================

calculateNeuron();

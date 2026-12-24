
/* =========================================
   Kapitel 7 – Backpropagation Explorer
   ========================================= */

// Eingaben und Zielwert
const x = [2, 3];
const target = 1;

// Hidden Layer: 2 Eingaben, 2 Neuronen
const W1 = [
    [0.5, 0.2],
    [0.1, 0.4]
];

const b1 = [0.1, -0.2];

// Output Layer: 2 Hidden-Neuronen, 1 Output
const W2 = [0.5, -0.2];
const b2 = -1;

// Aktuell ausgewählte Verbindung
let selectedWeight = "o-0";


/* =========================================
   1. Activation Functions
   ========================================= */

function relu(z) {
    return Math.max(0, z);
}

function reluDerivative(z) {
    return z > 0 ? 1 : 0;
}


/* =========================================
   2. Forward Pass
   ========================================= */

function forward() {
    const hiddenZ = W1.map((row, i) =>
        row.reduce(
            (sum, weight, j) => sum + weight * x[j],
            b1[i]
        )
    );

    const hiddenA = hiddenZ.map(relu);

    const prediction = W2.reduce(
        (sum, weight, i) =>
            sum + weight * hiddenA[i],
        b2
    );

    const loss = (prediction - target) ** 2;

    return {
        hiddenZ,
        hiddenA,
        prediction,
        loss
    };
}


/* =========================================
   3. Backward Pass
   ========================================= */

function backward(result) {
    // Loss → Output
    const dLoss_dPrediction =
        2 * (result.prediction - target);

    // Output-Gewichte und Bias
    const dW2 = result.hiddenA.map(
        a => dLoss_dPrediction * a
    );

    const db2 = dLoss_dPrediction;

    // Output → Hidden-Aktivierungen
    const dHiddenA = W2.map(
        w => dLoss_dPrediction * w
    );

    // Rückwärts durch ReLU
    const reluGradients =
        result.hiddenZ.map(reluDerivative);

    const dHiddenZ = dHiddenA.map(
        (gradient, i) =>
            gradient * reluGradients[i]
    );

    // Gradienten der Hidden-Gewichte
    const dW1 = W1.map((row, i) =>
        row.map((weight, j) =>
            dHiddenZ[i] * x[j]
        )
    );

    // Gradienten der Hidden-Biases
    const db1 = [...dHiddenZ];

    return {
        dLoss_dPrediction,
        dW2,
        db2,
        dHiddenA,
        reluGradients,
        dHiddenZ,
        dW1,
        db1
    };
}


/* =========================================
   4. Forward Results
   ========================================= */

function updateForwardResults(result) {
    const formatVector = values =>
        `[${values.map(v => v.toFixed(2)).join(", ")}]`;

    document.getElementById("forward-results")
        .innerHTML = `
            <p>Hidden Z: ${formatVector(result.hiddenZ)}</p>
            <p>Nach ReLU: ${formatVector(result.hiddenA)}</p>
            <p>Vorhersage ŷ: ${result.prediction.toFixed(4)}</p>
            <p>Loss L: ${result.loss.toFixed(4)}</p>
        `;
}


/* =========================================
   5. Backward Results
   ========================================= */

function updateBackwardResults(g) {
    const formatVector = values =>
        `[${values.map(v => v.toFixed(4)).join(", ")}]`;

    document.getElementById("backward-results")
        .innerHTML = `
            <p>Loss → Output:</p>
            <strong>∂L/∂ŷ = ${g.dLoss_dPrediction.toFixed(4)}</strong>

            <p>Output-Gewichte:</p>
            <p>∂L/∂w₁⁽²⁾ = ${g.dW2[0].toFixed(4)}</p>
            <p>∂L/∂w₂⁽²⁾ = ${g.dW2[1].toFixed(4)}</p>
            <p>∂L/∂b⁽²⁾ = ${g.db2.toFixed(4)}</p>

            <p>Hidden-Aktivierungen:</p>
            <p>∂L/∂h = ${formatVector(g.dHiddenA)}</p>

            <p>Nach ReLU-Ableitung:</p>
            <p>∂L/∂z⁽¹⁾ = ${formatVector(g.dHiddenZ)}</p>

            <p>Hidden-Gewichte:</p>
            <p>Neuron 1: ${formatVector(g.dW1[0])}</p>
            <p>Neuron 2: ${formatVector(g.dW1[1])}</p>

            <p>Hidden-Biases:</p>
            <p>${formatVector(g.db1)}</p>
        `;
}


/* =========================================
   6. Gradient Inspector
   ========================================= */

function inspectWeight(result, g) {
    const [layer, first, second] =
        selectedWeight.split("-");

    const i = Number(first);
    const j = Number(second);

    let title;
    let weight;
    let gradient;
    let calculation;

    if (layer === "o") {
        // Hidden → Output
        title = `Hidden ${i + 1} → Output`;
        weight = W2[i];
        gradient = g.dW2[i];

        calculation = [
            ["Loss-Gradient", g.dLoss_dPrediction.toFixed(4)],
            ["Hidden-Aktivierung", result.hiddenA[i].toFixed(4)],
            ["Kettenregel",
                `${g.dLoss_dPrediction.toFixed(4)} × ` +
                `${result.hiddenA[i].toFixed(4)}`
            ]
        ];

    } else {
        // Input → Hidden
        title = `Input ${j + 1} → Hidden ${i + 1}`;
        weight = W1[i][j];
        gradient = g.dW1[i][j];

        calculation = [
            ["Loss-Gradient", g.dLoss_dPrediction.toFixed(4)],
            ["Output-Gewicht", W2[i].toFixed(4)],
            ["ReLU-Ableitung",
                g.reluGradients[i].toFixed(4)
            ],
            ["Eingabewert", x[j].toFixed(4)],
            ["Kettenregel",
                `${g.dLoss_dPrediction.toFixed(4)} × ` +
                `${W2[i].toFixed(4)} × ` +
                `${g.reluGradients[i].toFixed(4)} × ` +
                `${x[j].toFixed(4)}`
            ]
        ];
    }

    document.getElementById("gradient-inspector")
        .innerHTML = `
            <h3>${title}</h3>

            <div class="inspector-metrics">
                <div>
                    <span>Gewicht</span>
                    <strong>${weight.toFixed(4)}</strong>
                </div>

                <div>
                    <span>Gradient</span>
                    <strong>${gradient.toFixed(4)}</strong>
                </div>
            </div>
        `;

    document.getElementById("calculation-steps")
        .innerHTML = `
            ${calculation.map(([label, value]) => `
                <div class="calculation-row">
                    <span>${label}</span>
                    <strong>${value}</strong>
                </div>
            `).join("")}

            <div class="calculation-row result">
                <span>∂L/∂w</span>
                <strong>${gradient.toFixed(4)}</strong>
            </div>
        `;
}


/* =========================================
   7. Connection Highlighting
   ========================================= */

function highlightConnection() {
    document.querySelectorAll(
        ".connections line[data-weight]"
    ).forEach(line => {
        line.classList.toggle(
            "selected",
            line.dataset.weight === selectedWeight
        );
    });
}

function enableConnectionClicks(result, gradients) {
    document.querySelectorAll(
        ".connections line[data-weight]"
    ).forEach(line => {
        line.addEventListener("click", () => {
            selectedWeight = line.dataset.weight;

            highlightConnection();
            inspectWeight(result, gradients);
        });
    });
}


function checkGradients() {
    const epsilon = 1e-5;
    const analytic = backward(forward());

    const tests = [];

    // Hidden Layer: alle 4 Gewichte
    W1.forEach((row, i) => {
        row.forEach((original, j) => {
            W1[i][j] = original + epsilon;
            const lossPlus = forward().loss;

            W1[i][j] = original - epsilon;
            const lossMinus = forward().loss;

            W1[i][j] = original;

            const numerical =
                (lossPlus - lossMinus) / (2 * epsilon);

            tests.push({
                name: `W1[${i}][${j}]`,
                analytic: analytic.dW1[i][j],
                numerical
            });
        });
    });

    // Output Layer: beide Gewichte
    W2.forEach((original, i) => {
        W2[i] = original + epsilon;
        const lossPlus = forward().loss;

        W2[i] = original - epsilon;
        const lossMinus = forward().loss;

        W2[i] = original;

        const numerical =
            (lossPlus - lossMinus) / (2 * epsilon);

        tests.push({
            name: `W2[${i}]`,
            analytic: analytic.dW2[i],
            numerical
        });
    });

    console.table(tests.map(test => ({
        Parameter: test.name,
        Analytisch: test.analytic.toFixed(6),
        Numerisch: test.numerical.toFixed(6),
        Differenz: Math.abs(
            test.analytic - test.numerical
        ).toExponential(2)
    })));

    const passed = tests.every(test =>
        Math.abs(test.analytic - test.numerical) < 1e-6
    );

    console.log(
        passed
            ? "Gradient Check: PASSED"
            : "Gradient Check: FAILED"
    );
}

/* =========================================
   8. Initial Calculation
   ========================================= */

const result = forward();
const gradients = backward(result);

updateForwardResults(result);
updateBackwardResults(gradients);

enableConnectionClicks(result, gradients);
highlightConnection();
inspectWeight(result, gradients);

console.log("Forward:", result);
console.log("Backward:", gradients);


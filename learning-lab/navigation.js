
/* =========================================
   Digital Playground – Global Navigation
   ========================================= */

const navigationRoot = new URL(
    ".",
    document.currentScript.src
);

const chapters = [
    { title: "Neuron", path: "modules/neuron/index.html" },
    { title: "Activation", path: "modules/activation/index.html" },
    { title: "Matrix", path: "modules/matrix/index.html" },
    { title: "Network", path: "modules/network/index.html" },
    { title: "Loss", path: "modules/loss/index.html" },
    { title: "Gradient", path: "modules/gradient/index.html" },
    { title: "Backprop", path: "modules/backprop/index.html" },
    { title: "Training", path: "modules/training/index.html" }
];

function navigationUrl(path) {
    return new URL(path, navigationRoot).href;
}

function initializeNavigation() {
    const currentPath =
        new URL(window.location.href).pathname;

    const activeIndex = chapters.findIndex(chapter =>
        new URL(chapter.path, navigationRoot).pathname ===
        currentPath
    );

    const isOverview =
        currentPath ===
        new URL("overview.html", navigationRoot).pathname;

    const navigation = document.createElement("nav");
    navigation.className = "dp-navigation";
    navigation.setAttribute(
        "aria-label",
        "Digital Playground Navigation"
    );

    navigation.innerHTML = `
        <div class="dp-navigation-inner">
            <a class="dp-brand"
               href="${navigationUrl("overview.html")}">
                <span class="dp-logo">DP</span>
                <span>Digital Playground</span>
            </a>

            <div class="dp-chapter-links">
                ${chapters.map((chapter, i) => `
                    <a href="${navigationUrl(chapter.path)}"
                       class="${i === activeIndex ? "active" : ""}"
                       ${i === activeIndex
                           ? 'aria-current="page"'
                           : ""}>
                        ${String(i + 1).padStart(2, "0")}
                        <span>${chapter.title}</span>
                    </a>
                `).join("")}
            </div>

            <a class="dp-overview-link
                      ${isOverview ? "active" : ""}"
               href="${navigationUrl("overview.html")}">
                Übersicht
            </a>
        </div>
    `;

    document.body.prepend(navigation);
}

initializeNavigation();
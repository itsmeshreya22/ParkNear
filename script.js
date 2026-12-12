const parks = [
    {
        id: 1,
        name: "Oxygen Park",
        location: "Morabadi",
        adultFee: null,
        childFee: null
    },
    {
        id: 2,
        name: "Rock Garden",
        location: "Kanke Road",
        adultFee: 30,
        childFee: null
    },
    {
        id: 3,
        name: "Nakshatra Van",
        location: "Ranchi University",
        adultFee: 15,
        childFee: 10
    },
    {
        id: 4,
        name: "Sidhu-Kanhu Park",
        location: "Morabadi",
        adultFee: null,
        childFee: null
    },
    {
        id: 5,
        name: "Biodiversity Park",
        location: "Lalkhatanga",
        adultFee: null,
        childFee: null
    },
    {
        id: 6,
        name: "MECON Rose Garden",
        location: "Doranda",
        adultFee: null,
        childFee: null
    },
    {
        id: 7,
        name: "Children's Park",
        location: "Harmu",
        adultFee: null,
        childFee: null
    },
    {
        id: 8,
        name: "Jail Park",
        location: "Ahirtoli",
        adultFee: null,
        childFee: null
    },
    {
        id: 9,
        name: "Kanke Dam Park",
        location: "Kanke Road",
        adultFee: null,
        childFee: null
    }
];

const $ = id => document.getElementById(id);
const selectedParks = new Set();

function formatFee(fee) {
    return fee === null ? "Not verified" : `₹${fee}`;
}

function renderParks() {
    const search = $("searchInput").value.toLowerCase().trim();
    const location = $("locationFilter").value;

    const filteredParks = parks.filter(park => {
        const matchesSearch =
            `${park.name} ${park.location}`
                .toLowerCase()
                .includes(search);

        const matchesLocation =
            location === "all" || park.location === location;

        return matchesSearch && matchesLocation;
    });

    $("parkCount").textContent =
        `Showing ${filteredParks.length} of ${parks.length} parks`;

    $("noParksMessage").hidden = filteredParks.length > 0;

    $("parksContainer").innerHTML = filteredParks.map(park => `
        <div class="park-card">
            <h3>🌳 ${park.name}</h3>
            <p>📍 ${park.location}</p>
            <p>Adult entry: ${formatFee(park.adultFee)}</p>
            <p>Child entry: ${formatFee(park.childFee)}</p>

            <button
                type="button"
                class="btn ${selectedParks.has(park.id) ? "selected" : ""}"
                data-park-id="${park.id}">
                ${selectedParks.has(park.id)
                    ? "✓ Added to comparison"
                    : "+ Add to comparison"}
            </button>
        </div>
    `).join("");

    document.querySelectorAll("[data-park-id]").forEach(button => {
        button.addEventListener("click", () => {
            const id = Number(button.dataset.parkId);

            if (selectedParks.has(id)) {
                selectedParks.delete(id);
            } else {
                selectedParks.add(id);
            }

            renderParks();
            renderComparison();
        });
    });
}

function renderComparison() {
    const selected = parks.filter(park =>
        selectedParks.has(park.id)
    );

    $("comparisonPlaceholder").hidden = selected.length > 0;
    $("clearComparison").hidden = selected.length === 0;

    if (selected.length === 0) {
        $("comparisonResults").innerHTML = "";
        calculateCosts();
        return;
    }

    $("comparisonResults").innerHTML = `
        <div class="comparison-table-wrapper">
            <table class="comparison-table">
                <thead>
                    <tr>
                        <th>Feature</th>
                        ${selected.map(park =>
                            `<th>${park.name}</th>`
                        ).join("")}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Location</td>
                        ${selected.map(park =>
                            `<td>${park.location}</td>`
                        ).join("")}
                    </tr>
                    <tr>
                        <td>Adult Entry</td>
                        ${selected.map(park =>
                            `<td>${formatFee(park.adultFee)}</td>`
                        ).join("")}
                    </tr>
                    <tr>
                        <td>Child Entry</td>
                        ${selected.map(park =>
                            `<td>${formatFee(park.childFee)}</td>`
                        ).join("")}
                    </tr>
                </tbody>
            </table>
        </div>
    `;

    calculateCosts();
}

function calculateCosts() {
    const adults = Number($("adultCount").value);
    const children = Number($("childCount").value);
    const results = $("costResults");

    if (
        !Number.isInteger(adults) ||
        adults < 1 ||
        adults > 50 ||
        !Number.isInteger(children) ||
        children < 0 ||
        children > 50
    ) {
        results.innerHTML =
            '<p class="warning">Enter 1–50 adults and 0–50 children.</p>';
        return;
    }

    const selected = parks.filter(park =>
        selectedParks.has(park.id)
    );

    if (selected.length === 0) {
        results.innerHTML =
            "<p>Select a park above to calculate its entry cost.</p>";
        return;
    }

    results.innerHTML = selected.map(park => {
        const adultUnknown = park.adultFee === null;
        const childUnknown =
            children > 0 && park.childFee === null;

        if (adultUnknown || childUnknown) {
            return `
                <div class="cost-card">
                    <h4>${park.name}</h4>
                    <p class="not-calculated">Total not available</p>
                    <p>Adult fee: ${formatFee(park.adultFee)}</p>
                    ${children > 0
                        ? `<p>Child fee: ${formatFee(park.childFee)}</p>`
                        : ""}
                    <p>Please confirm fees with the park.</p>
                </div>
            `;
        }

        const total =
            adults * park.adultFee +
            children * park.childFee;

        return `
            <div class="cost-card">
                <h4>${park.name}</h4>
                <p class="total">₹${total}</p>
                <p>${adults} adult(s) and ${children} child(ren)</p>
                <p>Estimated entry cost only.</p>
            </div>
        `;
    }).join("");
}

function clearFilters() {
    $("searchInput").value = "";
    $("locationFilter").value = "all";
    renderParks();
}

function clearComparison() {
    selectedParks.clear();
    renderParks();
    renderComparison();
}

document.addEventListener("DOMContentLoaded", () => {
    $("searchInput").addEventListener("input", renderParks);
    $("locationFilter").addEventListener("change", renderParks);
    $("clearFilters").addEventListener("click", clearFilters);
    $("clearComparison").addEventListener("click", clearComparison);
    $("calculateBtn").addEventListener("click", calculateCosts);
    $("adultCount").addEventListener("input", calculateCosts);
    $("childCount").addEventListener("input", calculateCosts);

    $("currentYear").textContent = new Date().getFullYear();

    renderParks();
    renderComparison();
});
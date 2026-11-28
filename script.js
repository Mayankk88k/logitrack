// ==========================================
// LOGITRACK - MAIN JAVASCRIPT
// ==========================================

const API_URL = "http://127.0.0.1:8000";

// ==========================================
// NAVBAR
// ==========================================

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {
    if (navbar) {
        navbar.style.boxShadow =
            window.scrollY > 50
                ? "0 4px 20px rgba(0,0,0,0.05)"
                : "none";
    }
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", function (e) {
        const target = document.querySelector(this.getAttribute("href"));

        if (target) {
            e.preventDefault();

            target.scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});

// ==========================================
// SHIPMENT DATA
// ==========================================

let allShipments = [];

// ==========================================
// LOAD SHIPMENTS FROM DATABASE
// ==========================================

async function loadShipments() {

    const container = document.getElementById("shipments-container");

    if (!container) return;

    container.innerHTML = `<div class="loading">Loading shipments...</div>`;

    try {

        const response = await fetch(`${API_URL}/shipments`);

        if (!response.ok) {
            throw new Error("Unable to fetch shipments");
        }

        allShipments = await response.json();

        updateStatistics(allShipments);
        renderShipmentTable(allShipments);

    } catch (error) {

        console.error("Shipment loading error:", error);

        container.innerHTML = `
            <div class="error-message">
                Unable to load shipments.
                Make sure your backend server is running.
            </div>
        `;
    }
}

// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics(shipments) {

    document.getElementById("total-shipments").textContent =
        shipments.length;

    document.getElementById("in-transit").textContent =
        shipments.filter(s =>
            s.status?.toLowerCase() === "in transit"
        ).length;

    document.getElementById("delivered").textContent =
        shipments.filter(s =>
            s.status?.toLowerCase() === "delivered"
        ).length;

    document.getElementById("pending").textContent =
        shipments.filter(s =>
            s.status?.toLowerCase() === "pending"
        ).length;
}

// ==========================================
// RENDER SHIPMENT TABLE
// ==========================================

function renderShipmentTable(shipments) {

    const container = document.getElementById("shipments-container");

    if (!container) return;

    if (shipments.length === 0) {

        container.innerHTML = `
            <p style="padding:30px;text-align:center;color:#777;">
                No shipments found.
            </p>
        `;

        return;
    }

    container.innerHTML = `

        <div class="table-wrapper">

            <table class="shipment-table">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Origin</th>
                        <th>Destination</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Cost</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    ${shipments.map(shipment => {

                        const statusClass = shipment.status
                            ?.toLowerCase()
                            .replace(/\s+/g, "-");

                        return `

                            <tr>

                                <td>#${shipment.shipment_id}</td>

                                <td>${shipment.origin}</td>

                                <td>${shipment.destination}</td>

                                <td>${shipment.shipment_date}</td>

                                <td>
                                    <span class="status ${statusClass}">
                                        ${shipment.status}
                                    </span>
                                </td>

                                <td>₹${shipment.shipping_cost}</td>

                                <td>
                                    <button
                                        class="track-btn"
                                        onclick="showShipmentDetails(${shipment.shipment_id})">
                                        View
                                    </button>
                                </td>

                            </tr>

                        `;

                    }).join("")}

                </tbody>

            </table>

        </div>
    `;
}

// ==========================================
// SEARCH AND FILTER
// ==========================================

const searchInput = document.getElementById("shipment-search");
const statusFilter = document.getElementById("status-filter");

if (searchInput) {
    searchInput.addEventListener("input", filterShipments);
}

if (statusFilter) {
    statusFilter.addEventListener("change", filterShipments);
}

function filterShipments() {

    const searchValue = searchInput.value.toLowerCase().trim();
    const statusValue = statusFilter.value.toLowerCase();

    const filteredShipments = allShipments.filter(shipment => {

        const matchesSearch =
            String(shipment.shipment_id).includes(searchValue) ||
            shipment.origin.toLowerCase().includes(searchValue) ||
            shipment.destination.toLowerCase().includes(searchValue);

        const matchesStatus =
            statusValue === "all" ||
            shipment.status.toLowerCase() === statusValue;

        return matchesSearch && matchesStatus;
    });

    renderShipmentTable(filteredShipments);
}

// ==========================================
// SHIPMENT DETAILS MODAL
// ==========================================

function showShipmentDetails(id) {

    const shipment = allShipments.find(
        s => s.shipment_id === id
    );

    if (!shipment) return;

    document.getElementById("modal-details").innerHTML = `

        <p><strong>Shipment ID:</strong> #${shipment.shipment_id}</p>

        <p><strong>Customer ID:</strong> ${shipment.customer_id}</p>

        <p><strong>Origin:</strong> ${shipment.origin}</p>

        <p><strong>Destination:</strong> ${shipment.destination}</p>

        <p><strong>Shipment Date:</strong> ${shipment.shipment_date}</p>

        <p><strong>Delivery Date:</strong>
            ${shipment.delivery_date || "Not yet delivered"}
        </p>

        <p><strong>Status:</strong> ${shipment.status}</p>

        <p><strong>Shipping Cost:</strong> ₹${shipment.shipping_cost}</p>

    `;

    document.getElementById("shipment-modal").classList.add("active");
}

// ==========================================
// CLOSE MODAL
// ==========================================

function closeShipmentModal() {

    document.getElementById("shipment-modal")
        .classList.remove("active");
}

const shipmentModal = document.getElementById("shipment-modal");

if (shipmentModal) {

    shipmentModal.addEventListener("click", function (e) {

        if (e.target === this) {
            closeShipmentModal();
        }

    });
}

// ESC KEY TO CLOSE MODAL

document.addEventListener("keydown", function (e) {

    if (e.key === "Escape") {
        closeShipmentModal();
    }

});

// ==========================================
// CUSTOMER SHIPMENT TRACKING
// ==========================================

async function trackShipment() {

    const input = document.getElementById("tracking-id");
    const resultContainer = document.getElementById("tracking-result");

    if (!input || !resultContainer) return;

    const shipmentId = input.value.trim();

    if (!shipmentId) {

        resultContainer.innerHTML = `
            <p class="tracking-error">
                Please enter a shipment ID.
            </p>
        `;

        return;
    }

    resultContainer.innerHTML = `
        <div class="loading">Searching shipment...</div>
    `;

    try {

        const response = await fetch(`${API_URL}/shipments`);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const shipments = await response.json();

        const shipment = shipments.find(
            s => String(s.shipment_id) === shipmentId
        );

        if (!shipment) {

            resultContainer.innerHTML = `
                <p class="tracking-error">
                    Shipment not found. Please check your tracking ID.
                </p>
            `;

            return;
        }

        resultContainer.innerHTML = `

            <div class="tracking-result-card">

                <h3>Shipment #${shipment.shipment_id}</h3>

                <p><strong>Origin:</strong> ${shipment.origin}</p>

                <p><strong>Destination:</strong> ${shipment.destination}</p>

                <p><strong>Shipment Date:</strong> ${shipment.shipment_date}</p>

                <p><strong>Delivery Date:</strong>
                    ${shipment.delivery_date || "Awaiting delivery"}
                </p>

                <p><strong>Status:</strong> ${shipment.status}</p>

                </div>

        `;

    } catch (error) {

        console.error(error);

        resultContainer.innerHTML = `
            <p class="tracking-error">
                Unable to track shipment. Please try again.
            </p>
        `;
    }
}

// ==========================================
// ENTER KEY TRACKING
// ==========================================

const trackingInput = document.getElementById("tracking-id");

if (trackingInput) {

    trackingInput.addEventListener("keypress", function (e) {

        if (e.key === "Enter") {
            trackShipment();
        }

    });

}

// ==========================================
// FOOTER YEAR
// ==========================================

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    loadShipments();

});
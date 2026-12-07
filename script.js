
// =====================================
// CUSTOMERS SECTION
// =====================================

const API_BASE_URL = "http://localhost:3000/api/customers";

const customerForm = document.getElementById("customerForm");
const customersTable = document.getElementById("customersTable");
const searchCustomer = document.getElementById("searchCustomer");

let customers = [];
let editingCustomerIndex = -1;


// =====================================
// SAVE CUSTOMERS LOCALLY
// =====================================

function saveCustomersLocally() {
    localStorage.setItem("customers", JSON.stringify(customers));
}


// =====================================
// DISPLAY CUSTOMERS
// =====================================

function displayCustomers(searchText = "") {

    if (!customersTable) return;

    customersTable.innerHTML = "";

    const search = searchText.toLowerCase().trim();

    const filteredCustomers = customers
        .map(function(customer, index) {
            return {
                customer: customer,
                index: index
            };
        })
        .filter(function(item) {

            const customer = item.customer;

            return (
                String(customer.name || "").toLowerCase().includes(search) ||
                String(customer.phone || "").toLowerCase().includes(search) ||
                String(customer.car || "").toLowerCase().includes(search) ||
                String(customer.plate || "").toLowerCase().includes(search)
            );

        });

    filteredCustomers.forEach(function(item) {

        const customer = item.customer;
        const index = item.index;

        const row = document.createElement("tr");

        [
            customer.name,
            customer.phone,
            customer.car,
            customer.plate,
            customer.nextServiceDate || "Not set"
        ].forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value || "";
            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            document.getElementById("customerName").value =
                customer.name || "";

            document.getElementById("customerPhone").value =
                customer.phone || "";

            document.getElementById("carModel").value =
                customer.car || "";

            document.getElementById("carPlate").value =
                customer.plate || "";

            document.getElementById("nextServiceDate").value =
                customer.nextServiceDate || "";

            editingCustomerIndex = index;

            customerForm.querySelector(
                "button[type='submit']"
            ).textContent = "Update Customer";

            customerForm.scrollIntoView({
                behavior: "smooth"
            });

        });

        actionCell.appendChild(editButton);


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", async function() {

            const confirmed = confirm(
                "Are you sure you want to delete this customer?"
            );

            if (!confirmed) return;

            try {

                // Delete from Backend if customer has a Backend ID

                if (customer.id) {

                    const response = await fetch(
                        `${API_BASE_URL}/${customer.id}`,
                        {
                            method: "DELETE"
                        }
                    );

                    const result = await response.json();
                    console.log("Update Price Response:", result);
                    console.log("Response Status:", response.status);

                    if (!response.ok) {
                        throw new Error(
                            result.message || "Could not delete customer."
                        );
                    }

                }

                // Delete from local array

                customers.splice(index, 1);

                if (editingCustomerIndex === index) {

                    editingCustomerIndex = -1;
                    customerForm.reset();

                    customerForm.querySelector(
                        "button[type='submit']"
                    ).textContent = "Add Customer";

                } else if (editingCustomerIndex > index) {

                    editingCustomerIndex--;

                }

                saveCustomersLocally();

                displayCustomers(
                    searchCustomer ? searchCustomer.value : ""
                );

                updateDashboard();

                if (customer.id) {
                    loadCustomersIntoTableFromMySQL();
                }

                alert("Customer deleted successfully!");

            } catch (error) {

                console.error("Delete Customer Error:", error);

                alert(error.message);

            }

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        customersTable.appendChild(row);

    });

}


// =====================================
// ADD AND UPDATE CUSTOMER
// =====================================

if (customerForm) {

    customerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const customer = {

            name: document.getElementById("customerName").value.trim(),

            phone: document.getElementById("customerPhone").value.trim(),

            car: document.getElementById("carModel").value.trim(),

            plate: document.getElementById("carPlate").value.trim(),

            nextServiceDate:
                document.getElementById("nextServiceDate").value

        };

        const submitButton = customerForm.querySelector(
            "button[type='submit']"
        );

        submitButton.disabled = true;

        try {

            // =====================================
            // ADD CUSTOMER TO BACKEND
            // =====================================

            if (editingCustomerIndex === -1) {

                const response = await fetch(API_BASE_URL, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(customer)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to add customer."
                    );
                }

                // Save the Backend customer including its ID

                customers.push(result.customer);

                alert("Customer added successfully to Backend!");

            }

            // =====================================
            // UPDATE CUSTOMER
            // =====================================

            else {

                const existingCustomer =
                    customers[editingCustomerIndex];

                // Update Backend customer if it has a Backend ID

                if (existingCustomer.id) {

                    const response = await fetch(
                        `${API_BASE_URL}/${existingCustomer.id}`,
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify(customer)
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            result.message || "Failed to update customer."
                        );
                    }

                    customers[editingCustomerIndex] = result.customer;

                    alert("Customer updated in Backend successfully!");

                } else {

                    // Old localStorage customers remain local

                    customers[editingCustomerIndex] = customer;

                    alert("Local customer updated successfully!");

                }

                editingCustomerIndex = -1;

                submitButton.textContent = "Add Customer";

            }

            // =====================================
            // SAVE AND REFRESH
            // =====================================

            saveCustomersLocally();

            displayCustomers(
                searchCustomer ? searchCustomer.value : ""
            );

            updateDashboard();

            customerForm.reset();

            checkMaintenanceReminders();

            // Refresh Backend customer list

            loadCustomersIntoTableFromMySQL();

        } catch (error) {

            console.error("Customer Save Error:", error);

            alert(
                "Could not save customer: " + error.message
            );

        } finally {

            submitButton.disabled = false;

        }

    });

}

// =====================================
// LOAD CUSTOMERS FROM MYSQL
// =====================================

async function loadCustomersIntoTableFromMySQL() {
    try {
        const response = await fetch(API_BASE_URL);

        if (!response.ok) {
            throw new Error("Could not load customers from database.");
        }

        const data = await response.json();

        customers = Array.isArray(data) ? data : [];

        // Keep a local copy as backup
        saveCustomersLocally();

        displayCustomers(
            searchCustomer ? searchCustomer.value : ""
        );

        updateDashboard();

        console.log("Customers loaded from MySQL:", customers.length);

    } catch (error) {
        console.error("Load Customers Error:", error);

        if (customersTable) {
            customersTable.innerHTML = `
                <tr>
                    <td colspan="6">
                        Could not load customers. Check backend connection.
                    </td>
                </tr>
            `;
        }
    }
}



// =====================================
// SEARCH CUSTOMERS
// =====================================

if (searchCustomer) {

    searchCustomer.addEventListener("input", function() {

        displayCustomers(searchCustomer.value);

    });

}


// Load customers when page opens

loadCustomersIntoTableFromMySQL();



// =====================================
// APPOINTMENTS SECTION
// =====================================

const APPOINTMENTS_API = "http://localhost:3000/api/appointments";

const appointmentForm = document.getElementById("appointmentForm");
const appointmentsTable = document.getElementById("appointmentsTable");

let appointments = [];
let editingAppointmentId = null;

// Submit Button
const appointmentSubmitButton =
    appointmentForm?.querySelector('button[type="submit"]');

// Load Appointments
async function loadAppointments() {
    try {
        const response = await fetch(APPOINTMENTS_API);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load appointments.");
        }

        appointments = data;
        displayAppointments();
        displayUpcomingAppointments();
        updateDashboard();

    } catch (error) {
        console.error("Appointments Error:", error);
        alert("Could not load appointments: " + error.message);
    }
}

// Display Appointments
function displayAppointments() {
    if (!appointmentsTable) return;

    appointmentsTable.innerHTML = "";

    appointments.forEach(function(appointment) {
        const row = document.createElement("tr");

        [
            appointment.customer,
            appointment.car,
            appointment.date,
            appointment.time,
            appointment.service
        ].forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value || "";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        // Edit Button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {
            document.getElementById("appointmentCustomer").value =
                appointment.customer || "";

            document.getElementById("appointmentCar").value =
                appointment.car || "";

            document.getElementById("appointmentDate").value =
                appointment.date || "";

            document.getElementById("appointmentTime").value =
                appointment.time || "";

            document.getElementById("serviceType").value =
                appointment.service || "";

            editingAppointmentId = appointment.id;

            if (appointmentSubmitButton) {
                appointmentSubmitButton.textContent = "Update Appointment";
            }

            appointmentForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });

        // Delete Button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", async function() {
            if (!confirm("Are you sure you want to delete this appointment?")) {
                return;
            }

            try {
                const response = await fetch(
                    APPOINTMENTS_API + "/" + appointment.id,
                    { method: "DELETE" }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Delete failed.");
                }

                appointments = appointments.filter(
                    item => item.id !== appointment.id
                );

                displayAppointments();
                displayUpcomingAppointments();
                updateDashboard();

                alert("Appointment deleted successfully!");

            } catch (error) {
                alert("Could not delete appointment: " + error.message);
            }
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        appointmentsTable.appendChild(row);
    });
}

// Add or Update Appointment
if (appointmentForm) {
    appointmentForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const appointment = {
            customer: document.getElementById("appointmentCustomer").value.trim(),
            car: document.getElementById("appointmentCar").value.trim(),
            date: document.getElementById("appointmentDate").value,
            time: document.getElementById("appointmentTime").value,
            service: document.getElementById("serviceType").value
        };

        try {
            const isEditing = editingAppointmentId !== null;

            const url = isEditing
                ? APPOINTMENTS_API + "/" + editingAppointmentId
                : APPOINTMENTS_API;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(appointment)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Appointment operation failed."
                );
            }

            if (isEditing) {
                const updatedAppointment = result.appointment || {
                    id: editingAppointmentId,
                    ...appointment
                };

                appointments = appointments.map(function(item) {
                    return item.id === editingAppointmentId
                        ? updatedAppointment
                        : item;
                });

                alert("Appointment updated successfully!");

            } else {
                appointments.push(result.appointment || result);

                alert("Appointment booked successfully!");
            }

            editingAppointmentId = null;

            if (appointmentSubmitButton) {
                appointmentSubmitButton.textContent = "Book Appointment";
            }

            appointmentForm.reset();

            displayAppointments();
            displayUpcomingAppointments();
            updateDashboard();

        } catch (error) {
            alert("Could not save appointment: " + error.message);
        }
    });
}

// Display Upcoming Appointments
function displayUpcomingAppointments() {
    if (!upcomingAppointmentsTable) return;

    upcomingAppointmentsTable.innerHTML = "";

    appointments.forEach(function(appointment) {
        const row = document.createElement("tr");

        [
            appointment.customer,
            appointment.car,
            appointment.date,
            appointment.time,
            appointment.service
        ].forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value || "";
            row.appendChild(cell);
        });

        upcomingAppointmentsTable.appendChild(row);
    });
}

// Load Data
loadAppointments();





// =====================================
// REPAIR TRACKING SECTION
// =====================================

const REPAIRS_API = "http://localhost:3000/api/repairs";

const repairForm = document.getElementById("repairForm");
const repairsTable = document.getElementById("repairsTable");
const repairSearchInput = document.getElementById("searchRepair");

let repairs = [];
let editingRepairId = null;


// =====================================
// UPDATE DASHBOARD SAFELY
// =====================================

function refreshRepairDashboard() {

    if (typeof window.updateDashboard === "function") {
        window.updateDashboard();
    }

}


// =====================================
// UPDATE STATUS COLORS
// =====================================

function updateRepairStatusStyle(selectElement) {

    selectElement.classList.remove(
        "status-pending",
        "status-progress",
        "status-completed"
    );

    if (selectElement.value === "Pending") {

        selectElement.classList.add("status-pending");

    } else if (selectElement.value === "In Progress") {

        selectElement.classList.add("status-progress");

    } else if (selectElement.value === "Completed") {

        selectElement.classList.add("status-completed");

    }

}


// =====================================
// LOAD REPAIRS
// =====================================

async function loadRepairs() {

    try {

        const response = await fetch(REPAIRS_API);

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Could not load repairs."
            );

        }

        if (!Array.isArray(data)) {

            throw new Error("Invalid repairs data from server.");

        }

        repairs = data;

        displayRepairs();

        refreshRepairDashboard();

    } catch (error) {

        console.error("Repairs Error:", error);

        alert(
            "Could not load repairs: " + error.message
        );

    }

}


// =====================================
// DISPLAY REPAIRS
// =====================================

function displayRepairs() {

    if (!repairsTable) return;

    repairsTable.innerHTML = "";

    repairs.forEach(function(repair) {

        const row = document.createElement("tr");


        // Customer, Car, Plate

        [
            repair.customer,
            repair.car,
            repair.plate
        ].forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value || "";

            row.appendChild(cell);

        });


        // =====================================
        // STATUS
        // =====================================

        const statusCell = document.createElement("td");

        const statusSelect = document.createElement("select");

        statusSelect.className = "status-select";

        ["Pending", "In Progress", "Completed"].forEach(
            function(status) {

                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;

                statusSelect.appendChild(option);

            }
        );

        statusSelect.value = repair.status || "Pending";

        updateRepairStatusStyle(statusSelect);


        // Update Status

        statusSelect.addEventListener("change", async function() {

            const oldStatus = repair.status || "Pending";

            const updatedRepair = {
                ...repair,
                status: statusSelect.value
            };

            try {

                const response = await fetch(
                    REPAIRS_API + "/" + repair.id,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify(updatedRepair)
                    }
                );

                const result = await response.json();

                if (!response.ok) {

                    throw new Error(
                        result.message || "Status update failed."
                    );

                }

                if (!result.repair) {

                    throw new Error(
                        "Server did not return updated repair data."
                    );

                }

                const index = repairs.findIndex(
                    item => item.id === repair.id
                );

                if (index !== -1) {

                    repairs[index] = result.repair;

                }

                updateRepairStatusStyle(statusSelect);

                refreshRepairDashboard();

            } catch (error) {

                console.error("Status Update Error:", error);

                alert(
                    "Could not update status: " + error.message
                );

                statusSelect.value = oldStatus;

                updateRepairStatusStyle(statusSelect);

            }

        });

        statusCell.appendChild(statusSelect);

        row.appendChild(statusCell);


        // =====================================
        // NOTES
        // =====================================

        const notesCell = document.createElement("td");

        notesCell.textContent = repair.notes || "";

        row.appendChild(notesCell);


        // =====================================
        // ACTIONS
        // =====================================

        const actionCell = document.createElement("td");


        // =====================================
        // EDIT BUTTON
        // =====================================

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            document.getElementById("repairCustomer").value =
                repair.customer || "";

            document.getElementById("repairCar").value =
                repair.car || "";

            document.getElementById("repairPlate").value =
                repair.plate || "";

            document.getElementById("repairStatus").value =
                repair.status || "Pending";

            document.getElementById("repairNotes").value =
                repair.notes || "";

            editingRepairId = repair.id;

            repairForm.querySelector(
                "button[type='submit']"
            ).textContent = "Update Repair";

            repairForm.scrollIntoView({
                behavior: "smooth"
            });

        });

        actionCell.appendChild(editButton);


        // =====================================
        // DELETE BUTTON
        // =====================================

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", async function() {

            if (!confirm("Are you sure you want to delete this repair?")) {
                return;
            }

            try {

                const response = await fetch(
                    REPAIRS_API + "/" + repair.id,
                    {
                        method: "DELETE"
                    }
                );

                const result = await response.json();

                if (!response.ok) {

                    throw new Error(
                        result.message || "Delete failed."
                    );

                }

                repairs = repairs.filter(
                    item => item.id !== repair.id
                );

                if (editingRepairId === repair.id) {

                    editingRepairId = null;

                    repairForm.reset();

                    repairForm.querySelector(
                        "button[type='submit']"
                    ).textContent = "Add Repair";

                }

                displayRepairs();

                refreshRepairDashboard();

                alert("Repair deleted successfully!");

            } catch (error) {

                console.error("Delete Repair Error:", error);

                alert(
                    "Could not delete repair: " + error.message
                );

            }

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        repairsTable.appendChild(row);

    });

    filterRepairRows();

}


// =====================================
// SEARCH REPAIRS
// =====================================

function filterRepairRows() {

    if (!repairsTable || !repairSearchInput) return;

    const searchValue =
        repairSearchInput.value.toLowerCase().trim();

    const rows = repairsTable.querySelectorAll("tr");

    rows.forEach(function(row) {

        const searchableText =
            row.textContent.toLowerCase();

        row.style.display =
            searchableText.includes(searchValue) ? "" : "none";

    });

}


if (repairSearchInput) {

    repairSearchInput.addEventListener(
        "input",
        filterRepairRows
    );

}


// =====================================
// ADD OR UPDATE REPAIR
// =====================================

if (repairForm) {

    repairForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const repair = {

            customer: document.getElementById("repairCustomer").value.trim(),

            car: document.getElementById("repairCar").value.trim(),

            plate: document.getElementById("repairPlate").value.trim(),

            status: document.getElementById("repairStatus").value,

            notes: document.getElementById("repairNotes").value.trim()

        };


        if (
            !repair.customer ||
            !repair.car ||
            !repair.plate
        ) {

            alert("Please fill in customer name, car model, and plate number.");

            return;

        }


        try {

            const isEditing = editingRepairId !== null;

            const response = await fetch(

                isEditing
                    ? REPAIRS_API + "/" + editingRepairId
                    : REPAIRS_API,

                {

                    method: isEditing ? "PUT" : "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(repair)

                }

            );

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message || "Could not save repair."
                );

            }

            if (!result.repair) {

                throw new Error(
                    "Server did not return repair data."
                );

            }

            editingRepairId = null;

            await loadRepairs();

            repairForm.reset();

            repairForm.querySelector(
                "button[type='submit']"
            ).textContent = "Add Repair";

            alert(
                isEditing
                    ? "Repair updated successfully!"
                    : "Repair added successfully!"
            );

        } catch (error) {

            console.error("Repair Save Error:", error);

            alert(
                "Could not save repair: " + error.message
            );

        }

    });

}


// =====================================
// START
// =====================================

loadRepairs();




 // =====================================
 // PRICE LIST SECTION
 // =====================================

const PRICES_API = "http://localhost:3000/api/prices";

const priceForm = document.getElementById("priceForm");
const priceTable = document.getElementById("priceTable");

let prices = [];
let editingPriceId = null;


// =====================================
// LOAD PRICES FROM MYSQL
// =====================================

async function loadPrices() {
    try {
        const response = await fetch(PRICES_API);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load prices.");
        }

        if (!Array.isArray(data)) {
            throw new Error("Invalid prices data from server.");
        }

        prices = data;
        displayPrices();

        return true;

    } catch (error) {
        console.error("Prices Error:", error);
        alert("Could not load prices: " + error.message);

        return false;
    }
}


// =====================================
// DISPLAY PRICES
// =====================================

function displayPrices() {

    if (!priceTable) return;

    priceTable.innerHTML = "";

    prices.forEach(function(price) {

        if (!price) return;

        const row = document.createElement("tr");

        // Service Name
        const nameCell = document.createElement("td");
        nameCell.textContent = price.service || "";
        row.appendChild(nameCell);

        // Service Price
        const priceCell = document.createElement("td");
        priceCell.textContent = Number(price.price) + " EGP";
        row.appendChild(priceCell);

        // Actions
        const actionCell = document.createElement("td");


        // =====================================
        // EDIT BUTTON
        // =====================================

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            document.getElementById("priceService").value =
                price.service;

            document.getElementById("servicePrice").value =
                price.price;

            editingPriceId = price.id;

            priceForm.querySelector(
                "button[type='submit']"
            ).textContent = "Update Service";

            priceForm.scrollIntoView({
                behavior: "smooth"
            });

        });

        actionCell.appendChild(editButton);


        // =====================================
        // DELETE BUTTON
        // =====================================

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", async function() {

            if (!confirm("Are you sure you want to delete this service?")) {
                return;
            }

            try {

                const response = await fetch(
                    PRICES_API + "/" + price.id,
                    {
                        method: "DELETE"
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Delete failed."
                    );
                }

                if (editingPriceId === price.id) {

                    editingPriceId = null;

                    priceForm.reset();

                    priceForm.querySelector(
                        "button[type='submit']"
                    ).textContent = "Add Service";
                }

                await loadPrices();

                alert("Service deleted successfully!");

            } catch (error) {

                console.error("Delete Price Error:", error);

                alert(
                    "Could not delete service: " + error.message
                );
            }

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        priceTable.appendChild(row);

    });

}


// =====================================
// ADD OR UPDATE PRICE
// =====================================

if (priceForm) {

    priceForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const serviceName =
            document.getElementById("priceService").value.trim();

        const servicePrice =
            document.getElementById("servicePrice").value;

        // Validate inputs
        if (!serviceName || servicePrice === "") {

            alert("Please enter service name and price.");

            return;
        }

        if (
            !Number.isFinite(Number(servicePrice)) ||
            Number(servicePrice) < 0
        ) {

            alert("Please enter a valid price.");

            return;
        }

        const priceData = {
            service: serviceName,
            price: Number(servicePrice)
        };

        try {

            const isEditing = editingPriceId !== null;

            const url = isEditing
                ? PRICES_API + "/" + editingPriceId
                : PRICES_API;

            const response = await fetch(url, {

                method: isEditing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(priceData)

            });

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message || "Could not save service."
                );
            }

            // Reset editing mode
            editingPriceId = null;

            // Reload the latest data from MySQL
            const loaded = await loadPrices();

            if (!loaded) {

                alert(
                    "Service was saved, but the table could not be refreshed. Please refresh the page."
                );

                return;
            }

            // Reset form
            priceForm.reset();

            priceForm.querySelector(
                "button[type='submit']"
            ).textContent = "Add Service";

            alert(
                isEditing
                    ? "Service updated successfully!"
                    : "Service added successfully!"
            );

        } catch (error) {

            console.error("Price Save Error:", error);

            alert(
                "Could not save service: " + error.message
            );

        }

    });

}


// =====================================
// START
// =====================================

loadPrices();


// =====================================
// AI ASSISTANT SECTION
// =====================================

const chatForm = document.getElementById("chatForm");
const chatBox = document.getElementById("chatBox");

const aiBookingForm = document.getElementById("aiBookingForm");
const aiAppointmentForm = document.getElementById("aiAppointmentForm");

const AI_PRICES_API = "http://localhost:3000/api/prices";
const AI_REPAIRS_API = "http://localhost:3000/api/repairs";


// =====================================
// ADD CHAT MESSAGE
// =====================================

function addChatMessage(sender, message) {

    if (!chatBox) return;

    const paragraph = document.createElement("p");

    paragraph.textContent = sender + ": " + message;
    paragraph.style.whiteSpace = "pre-line";

    chatBox.appendChild(paragraph);

    chatBox.scrollTop = chatBox.scrollHeight;
}


// =====================================
// NORMALIZE TEXT
// =====================================

function normalizeAIText(text) {

    return String(text || "")
        .toLowerCase()
        .replace(/[.,!?;:]/g, " ")
        .trim();
}


// =====================================
// FETCH CURRENT PRICES
// =====================================

async function getAIPrices() {

    const response = await fetch(AI_PRICES_API);

    const prices = await response.json();

    if (!response.ok) {
        throw new Error("Could not load prices.");
    }

    if (!Array.isArray(prices) || prices.length === 0) {
        return "There are no prices available yet.";
    }

    let answer = "Here are our current service prices:\n";

    prices.forEach(function(item) {

        answer +=
            item.service + ": " +
            Number(item.price) + " EGP\n";

    });

    return answer;
}


// =====================================
// GET AVAILABLE SERVICES
// =====================================

async function getAIServices() {

    const response = await fetch(AI_PRICES_API);

    const services = await response.json();

    if (!response.ok) {
        throw new Error("Could not load services.");
    }

    if (!Array.isArray(services) || services.length === 0) {
        return "There are no services available currently.";
    }

    let answer = "Our available services are:\n";

    services.forEach(function(item) {

        answer += "- " + item.service + "\n";

    });

    return answer;
}


// =====================================
// SEARCH REPAIR STATUS
// =====================================

async function getAIRepairStatus(question) {

    const response = await fetch(AI_REPAIRS_API);

    const repairs = await response.json();

    if (!response.ok) {
        throw new Error("Could not load repair information.");
    }

    if (!Array.isArray(repairs) || repairs.length === 0) {
        return "There are no repair records available yet.";
    }

    const normalizedQuestion = normalizeAIText(question);

    const stopWords = [
        "repair", "repairs", "status", "track",
        "tracking", "what", "is", "the", "of",
        "my", "for", "about", "please", "check",
        "car", "customer", "tell", "me", "show"
    ];

    const searchWords = normalizedQuestion
        .split(/\s+/)
        .filter(function(word) {
            return word.length >= 3 && !stopWords.includes(word);
        });

    if (searchWords.length === 0) {

        return "Please enter the customer's name, car model, or plate number so I can find the repair status.";
    }

    const matchingRepairs = repairs.filter(function(repair) {

        const customer = normalizeAIText(repair.customer);
        const car = normalizeAIText(repair.car);
        const plate = normalizeAIText(repair.plate);

        return searchWords.some(function(word) {

            return (
                customer.includes(word) ||
                car.includes(word) ||
                plate.includes(word)
            );

        });

    });

    if (matchingRepairs.length === 0) {

        return "I couldn't find a matching repair. Please check the customer's name, car model, or plate number.";
    }

    let answer = "Repair information:\n";

    matchingRepairs.forEach(function(repair) {

        answer +=
            "Customer: " + (repair.customer || "N/A") + "\n" +
            "Car: " + (repair.car || "N/A") + "\n" +
            "Plate: " + (repair.plate || "N/A") + "\n" +
            "Status: " + (repair.status || "Not available") + "\n\n";

    });

    return answer;
}


// =====================================
// SHOW APPOINTMENT FORM
// =====================================

function showAIAppointmentForm() {

    if (aiBookingForm) {
        aiBookingForm.style.display = "block";
        aiBookingForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    if (aiAppointmentForm) {
        aiAppointmentForm.style.display = "block";

        if (!aiBookingForm) {
            aiAppointmentForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }

}


// =====================================
// PROCESS AI QUESTION
// =====================================

async function getAIAnswer(question) {

    const lowerQuestion = normalizeAIText(question);

    // PRICE QUESTIONS

    if (
        lowerQuestion.includes("price") ||
        lowerQuestion.includes("cost") ||
        lowerQuestion.includes("how much")
    ) {

        return await getAIPrices();

    }


    // APPOINTMENT QUESTIONS

    if (
        lowerQuestion.includes("appointment") ||
        lowerQuestion.includes("book") ||
        lowerQuestion.includes("booking") ||
        lowerQuestion.includes("schedule")
    ) {

        showAIAppointmentForm();

        return "You can book an appointment using the form below.";

    }


    // REPAIR QUESTIONS

    if (
        lowerQuestion.includes("repair") ||
        lowerQuestion.includes("status") ||
        lowerQuestion.includes("track")
    ) {

        return await getAIRepairStatus(question);

    }


    // SERVICE QUESTIONS

    if (
        lowerQuestion.includes("service") ||
        lowerQuestion.includes("services") ||
        lowerQuestion.includes("maintenance")
    ) {

        return await getAIServices();

    }


    // GREETING

    if (
        lowerQuestion === "hello" ||
        lowerQuestion === "hi" ||
        lowerQuestion === "hey" ||
        lowerQuestion.includes("good morning") ||
        lowerQuestion.includes("good evening")
    ) {

        return "Hello! Welcome to AutoCare Service Center. How can I help you today?";

    }


    // THANK YOU

    if (
        lowerQuestion.includes("thank") ||
        lowerQuestion.includes("thanks")
    ) {

        return "You're welcome! Thank you for choosing AutoCare Service Center.";

    }


    // DEFAULT ANSWER

    return "I can help you with:\n- Service prices\n- Available services\n- Booking appointments\n- Repair tracking\n\nPlease ask me about one of these topics.";

}


// =====================================
// AI CHAT FORM
// =====================================

if (chatForm && chatBox) {

    chatForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const questionInput =
            document.getElementById("userQuestion");

        if (!questionInput) return;

        const question = questionInput.value.trim();

        if (!question) return;

        // Display user message

        addChatMessage("You", question);

        // Clear input

        questionInput.value = "";

        try {

            // Get assistant answer

            const answer = await getAIAnswer(question);

            // Display assistant message

            addChatMessage("Assistant", answer);

        } catch (error) {

            console.error("AI Assistant Error:", error);

            addChatMessage(
                "Assistant",
                "Sorry, I couldn't connect to the AutoCare server. Please try again."
            );

        }

    });

}





// =====================================
// AI APPOINTMENT BOOKING
// =====================================

const AI_APPOINTMENTS_API =
    "http://localhost:3000/api/appointments";

if (aiAppointmentForm) {

    aiAppointmentForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const newAppointment = {

            customer: document.getElementById("aiCustomerName").value.trim(),

            car: document.getElementById("aiCarModel").value.trim(),

            date: document.getElementById("aiAppointmentDate").value,

            time: document.getElementById("aiAppointmentTime").value,

            service: document.getElementById("aiServiceType").value.trim()

        };


        // Validate fields

        if (
            !newAppointment.customer ||
            !newAppointment.car ||
            !newAppointment.date ||
            !newAppointment.time ||
            !newAppointment.service
        ) {

            alert("Please fill in all appointment details.");

            return;

        }


        // Prevent past dates

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const selectedDate = new Date(
            newAppointment.date + "T00:00:00"
        );

        if (selectedDate < today) {

            alert("Please select a valid future date.");

            return;

        }


        try {

            const submitButton =
                aiAppointmentForm.querySelector(
                    "button[type='submit']"
                );

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Booking...";
            }


            // Save appointment in MySQL

            const response = await fetch(
                AI_APPOINTMENTS_API,
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(newAppointment)

                }
            );


            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message || "Could not book appointment."
                );

            }


            // Add confirmation message

            addChatMessage(
                "Assistant",
                "Your appointment has been booked successfully!"
            );


            // Reset form

            aiAppointmentForm.reset();


            // Hide booking form

            if (aiBookingForm) {
                aiBookingForm.style.display = "none";
            }

            aiAppointmentForm.style.display = "none";


            // Refresh dashboard

            if (typeof window.updateDashboard === "function") {
                await window.updateDashboard();
            }


            // Refresh upcoming appointments if available

            if (typeof displayUpcomingAppointments === "function") {
                displayUpcomingAppointments();
            }


            alert("Appointment booked successfully!");


        } catch (error) {

            console.error("AI Appointment Error:", error);

            addChatMessage(
                "Assistant",
                "Sorry, I couldn't book your appointment: " +
                error.message
            );

        } finally {

            const submitButton =
                aiAppointmentForm.querySelector(
                    "button[type='submit']"
                );

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Book Appointment";
            }

        }

    });

}



 // =====================================
 // DASHBOARD SECTION
 // =====================================

const totalCustomersElement =
    document.getElementById("totalCustomers");

const totalAppointmentsElement =
    document.getElementById("totalAppointments");

const carsUnderRepairElement =
    document.getElementById("carsUnderRepair");

const DASHBOARD_CUSTOMERS_API =
    "http://localhost:3000/api/customers";

const DASHBOARD_APPOINTMENTS_API =
    "http://localhost:3000/api/appointments";

const DASHBOARD_REPAIRS_API =
    "http://localhost:3000/api/repairs";


// =====================================
// LOAD DASHBOARD DATA
// =====================================

async function updateDashboard() {

    try {

        const [
            customersResponse,
            appointmentsResponse,
            repairsResponse
        ] = await Promise.all([

            fetch(DASHBOARD_CUSTOMERS_API),
            fetch(DASHBOARD_APPOINTMENTS_API),
            fetch(DASHBOARD_REPAIRS_API)

        ]);

        if (
            !customersResponse.ok ||
            !appointmentsResponse.ok ||
            !repairsResponse.ok
        ) {
            throw new Error("Could not load dashboard data.");
        }

        const customersData = await customersResponse.json();
        const appointmentsData = await appointmentsResponse.json();
        const repairsData = await repairsResponse.json();

        if (
            !Array.isArray(customersData) ||
            !Array.isArray(appointmentsData) ||
            !Array.isArray(repairsData)
        ) {
            throw new Error("Invalid dashboard data.");
        }


        // =====================================
        // TOTAL CUSTOMERS
        // =====================================

        if (totalCustomersElement) {

            totalCustomersElement.textContent =
                customersData.length;

        }


        // =====================================
        // TOTAL APPOINTMENTS
        // =====================================

        if (totalAppointmentsElement) {

            totalAppointmentsElement.textContent =
                appointmentsData.length;

        }


        // =====================================
        // CARS UNDER REPAIR
        // =====================================

        const carsUnderRepair = repairsData.filter(
            function(repair) {

                const status = String(
                    repair.status || ""
                ).trim().toLowerCase();

                return (
                    status === "pending" ||
                    status === "in progress"
                );

            }
        );

        if (carsUnderRepairElement) {

            carsUnderRepairElement.textContent =
                carsUnderRepair.length;

        }


        console.log("Dashboard Updated Successfully!");

        console.log("Total Customers:", customersData.length);
        console.log("Total Appointments:", appointmentsData.length);
        console.log("Cars Under Repair:", carsUnderRepair.length);


    } catch (error) {

        console.error("Dashboard Error:", error);

    }

}


// Load Dashboard
updateDashboard();


// =====================================
// UPCOMING APPOINTMENTS SECTION
// =====================================

const upcomingAppointmentsTable =
    document.getElementById("upcomingAppointments");

if (upcomingAppointmentsTable) {
    displayUpcomingAppointments();
}



// =====================================
// ACTIVE SIDEBAR LINK
// =====================================

const sidebarLinks =
    document.querySelectorAll(".sidebar ul li a");

const currentPage =
    window.location.pathname.split("/").pop() || "index.html";


sidebarLinks.forEach(function(link) {

    const linkPage =
        new URL(link.href).pathname.split("/").pop();

    if (linkPage === currentPage) {

        link.classList.add("active");

    }

});


// =====================================
// IMPORT CUSTOMERS FROM EXCEL
// =====================================

const excelFileInput = document.getElementById("excelFile");
const importExcelBtn = document.getElementById("importExcelBtn");


if (importExcelBtn && excelFileInput) {

    importExcelBtn.addEventListener("click", function() {

        const file = excelFileInput.files[0];

        if (!file) {

            alert("Please select an Excel file first!");

            return;

        }

        if (typeof XLSX === "undefined") {

            alert("Excel library is not loaded. Check your internet connection.");

            return;

        }

        const reader = new FileReader();

        reader.onload = function(event) {

            try {

                const data = new Uint8Array(event.target.result);

                const workbook = XLSX.read(data, {
                    type: "array"
                });

                const firstSheet =
                    workbook.Sheets[workbook.SheetNames[0]];

                const excelCustomers =
                    XLSX.utils.sheet_to_json(firstSheet, {
                        defval: ""
                    });

                if (excelCustomers.length === 0) {

                    alert("The Excel file is empty!");

                    return;

                }

                let importedCount = 0;
                let skippedCount = 0;

                excelCustomers.forEach(function(row) {

                    const normalizedRow = {};

                    Object.keys(row).forEach(function(key) {

                        normalizedRow[key.trim().toLowerCase()] = row[key];

                    });

                    const customer = {

                        name: String(
                            normalizedRow["customer name"] ??
                            normalizedRow["name"] ??
                            ""
                        ).trim(),

                        phone: String(
                            normalizedRow["phone"] ??
                            normalizedRow["phone number"] ??
                            ""
                        ).trim(),

                        car: String(
                            normalizedRow["car model"] ??
                            normalizedRow["car"] ??
                            ""
                        ).trim(),

                        plate: String(
                            normalizedRow["plate number"] ??
                            normalizedRow["plate"] ??
                            ""
                        ).trim(),

                        nextServiceDate: String(
                            normalizedRow["next maintenance date"] ??
                            normalizedRow["next service date"] ??
                            ""
                        ).trim()

                    };

                    // Skip incomplete rows

                    if (
                        !customer.name ||
                        !customer.car ||
                        !customer.plate
                    ) {

                        skippedCount++;

                        return;

                    }

                    // Prevent duplicate customers

                    const alreadyExists = customers.some(function(existing) {

                        return (

                            String(existing.name || "").toLowerCase() ===
                            customer.name.toLowerCase() &&

                            String(existing.phone || "") ===
                            customer.phone &&

                            String(existing.car || "").toLowerCase() ===
                            customer.car.toLowerCase() &&

                            String(existing.plate || "").toLowerCase() ===
                            customer.plate.toLowerCase()

                        );

                    });

                    if (alreadyExists) {

                        skippedCount++;

                        return;

                    }

                    customers.push(customer);

                    importedCount++;

                });


                // Save customers

                localStorage.setItem(
                    "customers",
                    JSON.stringify(customers)
                );


                // Refresh page data

                displayCustomers();
                updateDashboard();

                checkMaintenanceReminders();

                alert(
                    "Excel Import Completed!\n" +
                    "Imported: " + importedCount +
                    "\nSkipped: " + skippedCount
                );

                excelFileInput.value = "";

            }

            catch(error) {

                console.error(error);

                alert(
                    "Error reading Excel file. Please check the file format."
                );

            }

        };

        reader.readAsArrayBuffer(file);

    });

}


// =====================================
// AUTOMATED MAINTENANCE REMINDERS
// =====================================

function checkMaintenanceReminders() {

    const savedCustomers =
        JSON.parse(localStorage.getItem("customers")) || [];

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const dueCustomers = [];

    savedCustomers.forEach(function(customer) {

        if (!customer.nextServiceDate) return;

        // Convert the date into a local date

        const dateParts = customer.nextServiceDate.split("-");

        if (dateParts.length !== 3) return;

        const serviceDate = new Date(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2])
        );

        serviceDate.setHours(0, 0, 0, 0);

        const difference = Math.round(
            (serviceDate - today) / (1000 * 60 * 60 * 24)
        );

        if (difference === 0) {

            dueCustomers.push({

                customer: customer,

                message: "Maintenance is due today!"

            });

        }

        else if (difference === 3) {

            dueCustomers.push({

                customer: customer,

                message: "Maintenance is due in 3 days!"

            });

        }

    });


    if (dueCustomers.length > 0) {

        let message =
            "AUTOCARE MAINTENANCE REMINDERS\n\n";

        dueCustomers.forEach(function(item) {

            message +=

                "Customer: " + item.customer.name +

                "\nCar: " + item.customer.car +

                "\nPhone: " + item.customer.phone +

                "\n" + item.message +

                "\n-------------------------\n";

        });

        alert(message);

    }

}


// Check reminders when the page loads

checkMaintenanceReminders();

// =====================================
// API TEST
// =====================================

async function testAPI() {

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        const data = await response.json();

        console.log("API Data:", data);

    } catch (error) {

        console.log("API Error:", error);

    }

}

// =====================================
// DISPLAY API USERS
// =====================================

async function loadAPIUsers() {

    const apiUsers = document.getElementById("apiUsers");

    if (!apiUsers) return;

    apiUsers.textContent = "Loading users...";

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const users = await response.json();

        apiUsers.replaceChildren();

        users.forEach(user => {

            const userCard = document.createElement("p");

            userCard.textContent =
                user.name + " - " + user.email;

            apiUsers.appendChild(userCard);

        });

    } catch (error) {

        apiUsers.textContent = "Could not load users.";

        console.log("API Error:", error);

    }
}

// =====================================
// API POST REQUEST
// =====================================

const apiCustomerForm =
    document.getElementById("apiCustomerForm");

if (apiCustomerForm) {

    apiCustomerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const customer = {
            name: document.getElementById("apiCustomerName").value,
            phone: document.getElementById("apiCustomerPhone").value,
            car: document.getElementById("apiCarModel").value
        };

        const result =
            document.getElementById("apiPostResult");

        result.textContent = "Sending data...";

        try {

            const response = await fetch(
                "https://jsonplaceholder.typicode.com/users",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(customer)
                }
            );

            if (!response.ok) {
                throw new Error("Failed to send data");
            }

            const data = await response.json();

            result.textContent =
                "Customer data sent successfully! API ID: " + data.id;

            apiCustomerForm.reset();

            console.log("POST Response:", data);

        } catch (error) {

            result.textContent = "Error sending customer data.";

            console.log("POST Error:", error);

        }

    });

}


// =====================================
// AUTOCARE JSON TEST
// =====================================

function testJSON() {

    const customer = {
        name: "Ahmed",
        phone: "01012345678",
        car: "Toyota Corolla",
        plate: "RTY678"
    };

    const jsonData = JSON.stringify(customer, null, 4);

    console.log("JSON Data:");
    console.log(jsonData);

    const convertedCustomer = JSON.parse(jsonData);

    console.log("Converted Customer:");
    console.log(convertedCustomer);

    console.log("Customer Name:", convertedCustomer.name);

}



// =====================================
// LOAD CUSTOMERS FROM AUTOCARE BACKEND
// =====================================

async function loadBackendCustomers() {

    const container = document.getElementById("backendCustomers");

    if (!container) return;

    container.textContent = "Loading customers...";

    try {

        const response = await fetch(API_BASE_URL);

        if (!response.ok) {
            throw new Error("Failed to load customers.");
        }

        const backendCustomers = await response.json();

        container.replaceChildren();

        if (backendCustomers.length === 0) {

            container.textContent = "No customers found.";

            return;
        }

        backendCustomers.forEach(function(customer) {

            const customerCard = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = customer.name;

            const phone = document.createElement("p");
            phone.textContent = "Phone: " + customer.phone;

            const car = document.createElement("p");
            car.textContent = "Car: " + customer.car;

            const plate = document.createElement("p");
            plate.textContent = "Plate: " + (customer.plate || "Not set");

            const date = document.createElement("p");
            date.textContent =
                "Next Maintenance: " +
                (customer.nextServiceDate || "Not set");

            customerCard.appendChild(name);
            customerCard.appendChild(phone);
            customerCard.appendChild(car);
            customerCard.appendChild(plate);
            customerCard.appendChild(date);

            container.appendChild(customerCard);

        });

        console.log("Backend Customers:", backendCustomers);

    } catch (error) {

        container.textContent =
            "Could not connect to AutoCare Backend.";

        console.error("Backend Error:", error);

    }

}

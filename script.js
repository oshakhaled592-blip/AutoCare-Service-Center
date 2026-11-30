

// =====================================
// CUSTOMERS SECTION
// =====================================

const customerForm = document.getElementById("customerForm");
const customersTable = document.getElementById("customersTable");
const searchCustomer = document.getElementById("searchCustomer");

let customers = JSON.parse(localStorage.getItem("customers")) || [];
let editingCustomerIndex = -1;

function displayCustomers(searchText = "") {

    if (!customersTable) return;

    customersTable.innerHTML = "";

    const filteredCustomers = customers
        .map(function(customer, index) {
            return { customer: customer, index: index };
        })
        .filter(function(item) {

            const customer = item.customer;
            const search = searchText.toLowerCase();

            return (
                customer.name.toLowerCase().includes(search) ||
                customer.phone.toLowerCase().includes(search) ||
                customer.car.toLowerCase().includes(search) ||
                customer.plate.toLowerCase().includes(search)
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
            cell.textContent = value;
            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            document.getElementById("customerName").value = customer.name;
            document.getElementById("customerPhone").value = customer.phone;
            document.getElementById("carModel").value = customer.car;
            document.getElementById("carPlate").value = customer.plate;
            document.getElementById("nextServiceDate").value =
                customer.nextServiceDate || "";

            editingCustomerIndex = index;

            customerForm.querySelector("button[type='submit']").textContent =
                "Update Customer";

            customerForm.scrollIntoView({ behavior: "smooth" });

        });

        actionCell.appendChild(editButton);

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            customers.splice(index, 1);

            if (editingCustomerIndex === index) {

                editingCustomerIndex = -1;
                customerForm.reset();

                customerForm.querySelector("button[type='submit']").textContent =
                    "Add Customer";

            } else if (editingCustomerIndex > index) {

                editingCustomerIndex--;

            }

            localStorage.setItem("customers", JSON.stringify(customers));

            displayCustomers(searchCustomer ? searchCustomer.value : "");
            updateDashboard();

            alert("Customer deleted successfully!");

        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        customersTable.appendChild(row);

    });

}


// ADD AND UPDATE CUSTOMER

if (customerForm) {

    customerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const customer = {

            name: document.getElementById("customerName").value.trim(),

            phone: document.getElementById("customerPhone").value.trim(),

            car: document.getElementById("carModel").value.trim(),

            plate: document.getElementById("carPlate").value.trim(),

            nextServiceDate:
                document.getElementById("nextServiceDate").value

        };

        if (editingCustomerIndex === -1) {

            customers.push(customer);
            alert("Customer added successfully!");

        } else {

            customers[editingCustomerIndex] = customer;
            editingCustomerIndex = -1;

            customerForm.querySelector("button[type='submit']").textContent =
                "Add Customer";

            alert("Customer updated successfully!");

        }

        localStorage.setItem("customers", JSON.stringify(customers));

        displayCustomers(searchCustomer ? searchCustomer.value : "");
        updateDashboard();

        customerForm.reset();

    });

}


// SEARCH CUSTOMERS

if (searchCustomer) {

    searchCustomer.addEventListener("input", function() {
        displayCustomers(searchCustomer.value);
    });

}

displayCustomers();



// =====================================
// APPOINTMENTS SECTION
// =====================================

const appointmentForm = document.getElementById("appointmentForm");
const appointmentsTable = document.getElementById("appointmentsTable");

let appointments = JSON.parse(localStorage.getItem("appointments")) || [];

function displayAppointments() {

    if (!appointmentsTable) return;

    appointmentsTable.innerHTML = "";

    appointments.forEach(function(appointment, index) {

        const row = document.createElement("tr");

        [
            appointment.customer,
            appointment.car,
            appointment.date,
            appointment.time,
            appointment.service
        ].forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            appointments.splice(index, 1);

            localStorage.setItem("appointments", JSON.stringify(appointments));

            displayAppointments();
            displayUpcomingAppointments();
            updateDashboard();

            alert("Appointment deleted successfully!");

        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        appointmentsTable.appendChild(row);

    });

}

if (appointmentForm) {

    appointmentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const appointment = {
            customer: document.getElementById("appointmentCustomer").value.trim(),
            car: document.getElementById("appointmentCar").value.trim(),
            date: document.getElementById("appointmentDate").value,
            time: document.getElementById("appointmentTime").value,
            service: document.getElementById("serviceType").value
        };

        appointments.push(appointment);

        localStorage.setItem("appointments", JSON.stringify(appointments));

        displayAppointments();
        displayUpcomingAppointments();
        updateDashboard();

        alert("Appointment booked successfully!");

        appointmentForm.reset();

    });

}

displayAppointments();


// =====================================
// REPAIR TRACKING SECTION
// =====================================

const repairForm = document.getElementById("repairForm");
const repairsTable = document.getElementById("repairsTable");
const repairSearchInput = document.getElementById("searchRepair");

let repairs = JSON.parse(localStorage.getItem("repairs")) || [];
let editingRepairIndex = -1;


// Update Status Colors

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


// Display Repairs

function displayRepairs() {

    if (!repairsTable) return;

    repairsTable.innerHTML = "";

    repairs.forEach(function(repair, index) {

        const row = document.createElement("tr");

        [
            repair.customer,
            repair.car,
            repair.plate
        ].forEach(function(value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        // Repair Status

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        statusSelect.className = "status-select";

        ["Pending", "In Progress", "Completed"].forEach(function(status) {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            if (repair.status === status) {
                option.selected = true;
            }

            statusSelect.appendChild(option);

        });

        updateRepairStatusStyle(statusSelect);

        statusSelect.addEventListener("change", function() {

            repairs[index].status = statusSelect.value;

            localStorage.setItem("repairs", JSON.stringify(repairs));

            updateRepairStatusStyle(statusSelect);
            updateDashboard();

        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        // Notes

        const notesCell = document.createElement("td");
        notesCell.textContent = repair.notes || "";
        row.appendChild(notesCell);

        // Actions

        const actionCell = document.createElement("td");

        // Edit Button

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            document.getElementById("repairCustomer").value = repair.customer;
            document.getElementById("repairCar").value = repair.car;
            document.getElementById("repairPlate").value = repair.plate;
            document.getElementById("repairStatus").value = repair.status;
            document.getElementById("repairNotes").value = repair.notes || "";

            editingRepairIndex = index;

            repairForm.querySelector("button[type='submit']").textContent =
                "Update Repair";

            repairForm.scrollIntoView({ behavior: "smooth" });

        });

        actionCell.appendChild(editButton);

        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            repairs.splice(index, 1);

            if (editingRepairIndex === index) {

                editingRepairIndex = -1;
                repairForm.reset();

                repairForm.querySelector("button[type='submit']").textContent =
                    "Add Repair";

            } else if (editingRepairIndex > index) {

                editingRepairIndex--;

            }

            localStorage.setItem("repairs", JSON.stringify(repairs));

            displayRepairs();
            updateDashboard();

            alert("Repair deleted successfully!");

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

    const searchValue = repairSearchInput.value.toLowerCase().trim();

    const rows = repairsTable.querySelectorAll("tr");

    rows.forEach(function(row) {

        const statusSelect = row.querySelector(".status-select");

        const searchableText = [
            row.cells[0]?.textContent || "",
            row.cells[1]?.textContent || "",
            row.cells[2]?.textContent || "",
            statusSelect ? statusSelect.value : "",
            row.cells[4]?.textContent || ""
        ].join(" ").toLowerCase();

        row.style.display = searchableText.includes(searchValue) ? "" : "none";

    });

}

if (repairSearchInput) {

    repairSearchInput.addEventListener("input", filterRepairRows);

}


// Add or Update Repair

if (repairForm) {

    repairForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const repair = {
            customer: document.getElementById("repairCustomer").value.trim(),
            car: document.getElementById("repairCar").value.trim(),
            plate: document.getElementById("repairPlate").value.trim(),
            status: document.getElementById("repairStatus").value,
            notes: document.getElementById("repairNotes").value.trim()
        };

        if (editingRepairIndex === -1) {

            repairs.push(repair);

            alert("Repair added successfully!");

        } else {

            repairs[editingRepairIndex] = repair;

            editingRepairIndex = -1;

            repairForm.querySelector("button[type='submit']").textContent =
                "Add Repair";

            alert("Repair updated successfully!");

        }

        localStorage.setItem("repairs", JSON.stringify(repairs));

        displayRepairs();
        updateDashboard();

        repairForm.reset();

    });

}

displayRepairs();


// =====================================
// PRICE LIST SECTION
// =====================================

const priceForm = document.getElementById("priceForm");
const priceTable = document.getElementById("priceTable");

let prices = JSON.parse(localStorage.getItem("prices")) || [];

function displayPrices() {

    if (!priceTable) return;

    priceTable.innerHTML = "";

    prices.forEach(function(price, index) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = price.service;
        row.appendChild(nameCell);

        const priceCell = document.createElement("td");
        priceCell.textContent = price.price + " EGP";
        row.appendChild(priceCell);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            prices.splice(index, 1);

            localStorage.setItem("prices", JSON.stringify(prices));

            displayPrices();

            alert("Service deleted successfully!");

        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        priceTable.appendChild(row);

    });

}

if (priceForm) {

    priceForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const price = {
            service: document.getElementById("priceService").value.trim(),
            price: document.getElementById("servicePrice").value
        };

        prices.push(price);

        localStorage.setItem("prices", JSON.stringify(prices));

        displayPrices();

        alert("Service added successfully!");

        priceForm.reset();

    });

}

displayPrices();



// =====================================
// AI ASSISTANT SECTION
// =====================================

const chatForm = document.getElementById("chatForm");
const chatBox = document.getElementById("chatBox");

const aiBookingForm = document.getElementById("aiBookingForm");
const aiAppointmentForm = document.getElementById("aiAppointmentForm");

if (chatForm && chatBox) {

    chatForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const question = document
            .getElementById("userQuestion")
            .value.trim();

        if (question === "") return;

        const userMessage = document.createElement("p");
        userMessage.textContent = "You: " + question;
        chatBox.appendChild(userMessage);

        let answer = "";
        const lowerQuestion = question.toLowerCase();

        if (lowerQuestion.includes("price")) {

            const savedPrices =
                JSON.parse(localStorage.getItem("prices")) || [];

            if (savedPrices.length > 0) {

                answer = "Here are our current service prices:\n";

                savedPrices.forEach(function(item) {
                    answer += item.service + ": " +
                              item.price + " EGP\n";
                });

            } else {
                answer = "There are no prices available yet.";
            }

        } else if (
            lowerQuestion.includes("appointment") ||
            lowerQuestion.includes("book")
        ) {

            answer = "Please fill in the appointment form below.";

            if (aiBookingForm) {
                aiBookingForm.style.display = "block";
            }

        } else if (lowerQuestion.includes("repair")) {

            answer = "You can track your car repair from the Repair Tracking page.";

        } else if (lowerQuestion.includes("service")) {

            answer = "We provide different car maintenance services.";

        } else if (
            lowerQuestion.includes("hello") ||
            lowerQuestion.includes("hi")
        ) {

            answer = "Hello! Welcome to AutoCare Service Center.";

        } else {

            answer = "Sorry, I can help you with prices, appointments, repairs, and services.";

        }

        const assistantMessage = document.createElement("p");
        assistantMessage.textContent = "Assistant: " + answer;
        chatBox.appendChild(assistantMessage);

        chatForm.reset();

    });

}


// =====================================
// AI APPOINTMENT BOOKING
// =====================================

if (aiAppointmentForm) {

    aiAppointmentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const newAppointment = {

            customer: document.getElementById("aiCustomerName").value.trim(),

            car: document.getElementById("aiCarModel").value.trim(),

            date: document.getElementById("aiAppointmentDate").value,

            time: document.getElementById("aiAppointmentTime").value,

            service: document.getElementById("aiServiceType").value.trim()

        };

        let appointments =
            JSON.parse(localStorage.getItem("appointments")) || [];

        appointments.push(newAppointment);

        localStorage.setItem(
            "appointments",
            JSON.stringify(appointments)
        );

        const confirmation = document.createElement("p");

        confirmation.textContent =
            "Assistant: Your appointment has been booked successfully!";

        chatBox.appendChild(confirmation);

        aiAppointmentForm.reset();

        if (aiBookingForm) {
            aiBookingForm.style.display = "none";
        }

        if (typeof displayAppointments === "function") {
            displayAppointments();
        }

        if (typeof displayUpcomingAppointments === "function") {
            displayUpcomingAppointments();
        }

        if (typeof updateDashboard === "function") {
            updateDashboard();
        }

        alert("Appointment booked successfully!");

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

function updateDashboard() {

    const savedCustomers =
        JSON.parse(localStorage.getItem("customers")) || [];

    const savedAppointments =
        JSON.parse(localStorage.getItem("appointments")) || [];

    const savedRepairs =
        JSON.parse(localStorage.getItem("repairs")) || [];

    const carsUnderRepair = savedRepairs.filter(function(repair) {

        return repair.status === "Pending" ||
               repair.status === "In Progress";

    });

    if (totalCustomersElement) {
        totalCustomersElement.textContent = savedCustomers.length;
    }

    if (totalAppointmentsElement) {
        totalAppointmentsElement.textContent = savedAppointments.length;
    }

    if (carsUnderRepairElement) {
        carsUnderRepairElement.textContent = carsUnderRepair.length;
    }

}

updateDashboard();


// =====================================
// UPCOMING APPOINTMENTS SECTION
// =====================================

const upcomingAppointmentsTable =
    document.getElementById("upcomingAppointments");

function displayUpcomingAppointments() {

    if (!upcomingAppointmentsTable) return;

    upcomingAppointmentsTable.innerHTML = "";

    const savedAppointments =
        JSON.parse(localStorage.getItem("appointments")) || [];

    savedAppointments
        .sort(function(a, b) {

            return new Date(a.date + " " + a.time) -
                   new Date(b.date + " " + b.time);

        })
        .forEach(function(appointment) {

            const row = document.createElement("tr");

            [
                appointment.customer,
                appointment.car,
                appointment.date,
                appointment.time,
                appointment.service
            ].forEach(function(value) {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            upcomingAppointmentsTable.appendChild(row);

        });

}

displayUpcomingAppointments();


// =====================================
// ACTIVE SIDEBAR LINK
// =====================================

const sidebarLinks = document.querySelectorAll(".sidebar ul li a");

const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

sidebarLinks.forEach(function(link) {

    const linkPage = new URL(link.href).pathname.split("/").pop();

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

    importExcelBtn.addEventListener("click", function () {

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

        reader.onload = function (event) {

            try {

                const data = new Uint8Array(event.target.result);

                const workbook = XLSX.read(data, {
                    type: "array"
                });

                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

                const excelCustomers = XLSX.utils.sheet_to_json(firstSheet, {
                    defval: ""
                });

                if (excelCustomers.length === 0) {
                    alert("The Excel file is empty!");
                    return;
                }

                let importedCount = 0;
                let skippedCount = 0;

                excelCustomers.forEach(function (row) {

                    // Read Excel column names
                    const normalizedRow = {};

                    Object.keys(row).forEach(function (key) {
                        normalizedRow[key.trim().toLowerCase()] = row[key];
                    });

                    const customer = {

                        name: String(
                            normalizedRow["customer name"] ??
                            normalizedRow["name"] ?? ""
                        ).trim(),

                        phone: String(
                            normalizedRow["phone"] ??
                            normalizedRow["phone number"] ?? ""
                        ).trim(),

                        car: String(
                            normalizedRow["car model"] ??
                            normalizedRow["car"] ?? ""
                        ).trim(),

                        plate: String(
                            normalizedRow["plate number"] ??
                            normalizedRow["plate"] ?? ""
                        ).trim()

                    };

                    // Skip incomplete rows
                    if (!customer.name || !customer.car || !customer.plate) {
                        skippedCount++;
                        return;
                    }

                    // Prevent duplicate customers
                    const alreadyExists = customers.some(function (existing) {

                        return (
                            existing.name.toLowerCase() === customer.name.toLowerCase() &&
                            existing.phone === customer.phone &&
                            existing.car.toLowerCase() === customer.car.toLowerCase() &&
                            existing.plate.toLowerCase() === customer.plate.toLowerCase()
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

                alert(
                    "Excel Import Completed!\n" +
                    "Imported: " + importedCount +
                    "\nSkipped: " + skippedCount
                );

                excelFileInput.value = "";

            } catch (error) {

                console.error(error);

                alert("Error reading Excel file. Please check the file format.");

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

    const todayDate =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const dueCustomers = savedCustomers.filter(function(customer) {

        return customer.nextServiceDate === todayDate;

    });

    if (dueCustomers.length > 0) {

        let message = "Maintenance Reminder!\n\n";

        dueCustomers.forEach(function(customer) {

            message +=
                "Customer: " + customer.name +
                "\nCar: " + customer.car +
                "\nPhone: " + customer.phone +
                "\n\n";

        });

        alert(message);

    }

}

// Check reminders when the page loads
checkMaintenanceReminders();

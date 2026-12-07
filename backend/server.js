
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = 3000;

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());

// =====================================
// HELPER FUNCTIONS
// =====================================

// Check that ID is a valid positive number
function isValidId(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Check required text fields
function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
}

// Validate date format and actual calendar date
function isValidDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

// Validate time format HH:MM or HH:MM:SS
function isValidTime(value) {
    return typeof value === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);
}

// =====================================
// DATABASE CONNECTION TEST
// =====================================

async function testDatabaseConnection() {
    try {
        const connection = await db.getConnection();

        console.log("MySQL Database Connected Successfully!");

        connection.release();

    } catch (error) {
        console.error("MySQL Connection Failed:", error.message);
    }
}

testDatabaseConnection();

// =====================================
// HOME AND TEST ROUTES
// =====================================

app.get("/", (req, res) => {
    res.send("Welcome to AutoCare Backend API!");
});

app.get("/api/test-server", (req, res) => {
    res.json({
        message: "AutoCare Backend Working",
        version: "AUTOCHECK_2026"
    });
});

app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            server: "Running",
            database: "Connected"
        });

    } catch (error) {
        console.error("Health Check Error:", error.message);

        res.status(500).json({
            server: "Running",
            database: "Disconnected"
        });
    }
});

// =====================================
// CUSTOMERS API
// =====================================

// GET ALL CUSTOMERS

app.get("/api/customers", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM Customers ORDER BY customer_id DESC"
        );

        const customers = rows.map(row => ({
            id: row.customer_id,
            name: row.customer_name,
            phone: row.phone,
            car: row.car_model,
            plate: row.plate_number,
            nextServiceDate: row.next_service_date
                ? String(row.next_service_date).slice(0, 10)
                : ""
        }));

        res.json(customers);

    } catch (error) {
        console.error("Get Customers Error:", error.message);

        res.status(500).json({
            message: "Could not load customers."
        });
    }
});


// ADD CUSTOMER

app.post("/api/customers", async (req, res) => {
    try {
        const name = cleanText(req.body.name);
        const phone = cleanText(req.body.phone);
        const car = cleanText(req.body.car);
        const plate = cleanText(req.body.plate);
        const nextServiceDate = req.body.nextServiceDate || null;

        if (!name || !phone || !car || !plate) {
            return res.status(400).json({
                message: "Please enter all required customer data."
            });
        }

        if (nextServiceDate && !isValidDate(nextServiceDate)) {
            return res.status(400).json({
                message: "Please enter a valid next service date."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO Customers
            (customer_name, phone, car_model, plate_number, next_service_date)
            VALUES (?, ?, ?, ?, ?)`,
            [name, phone, car, plate, nextServiceDate]
        );

        res.status(201).json({
            message: "Customer added successfully!",
            customer: {
                id: result.insertId,
                name,
                phone,
                car,
                plate,
                nextServiceDate: nextServiceDate || ""
            }
        });

    } catch (error) {
        console.error("Add Customer Error:", error.message);

        res.status(500).json({
            message: "Could not save customer."
        });
    }
});


// UPDATE CUSTOMER

app.put("/api/customers/:id", async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (!isValidId(customerId)) {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        const name = cleanText(req.body.name);
        const phone = cleanText(req.body.phone);
        const car = cleanText(req.body.car);
        const plate = cleanText(req.body.plate);
        const nextServiceDate = req.body.nextServiceDate || null;

        if (!name || !phone || !car || !plate) {
            return res.status(400).json({
                message: "Please enter all required customer data."
            });
        }

        if (nextServiceDate && !isValidDate(nextServiceDate)) {
            return res.status(400).json({
                message: "Please enter a valid next service date."
            });
        }

        const [result] = await db.execute(
            `UPDATE Customers
             SET customer_name = ?,
                 phone = ?,
                 car_model = ?,
                 plate_number = ?,
                 next_service_date = ?
             WHERE customer_id = ?`,
            [name, phone, car, plate, nextServiceDate, customerId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        res.json({
            message: "Customer updated successfully!",
            customer: {
                id: customerId,
                name,
                phone,
                car,
                plate,
                nextServiceDate: nextServiceDate || ""
            }
        });

    } catch (error) {
        console.error("Update Customer Error:", error.message);

        res.status(500).json({
            message: "Could not update customer."
        });
    }
});


// DELETE CUSTOMER

app.delete("/api/customers/:id", async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (!isValidId(customerId)) {
            return res.status(400).json({
                message: "Invalid customer ID."
            });
        }

        const [result] = await db.execute(
            "DELETE FROM Customers WHERE customer_id = ?",
            [customerId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        res.json({
            message: "Customer deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Customer Error:", error.message);

        res.status(500).json({
            message: "Could not delete customer. The customer may be linked to other records."
        });
    }
});


// =====================================
// APPOINTMENTS API
// =====================================

// GET ALL APPOINTMENTS

app.get("/api/appointments", async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT * FROM Appointments
             ORDER BY appointment_id DESC`
        );

        const appointments = rows.map(row => ({
            id: row.appointment_id,
            customer: row.customer_name,
            car: row.car_model,
            date: row.appointment_date
                ? String(row.appointment_date).slice(0, 10)
                : "",
            time: row.appointment_time,
            service: row.service_name
        }));

        res.json(appointments);

    } catch (error) {
        console.error("Get Appointments Error:", error.message);

        res.status(500).json({
            message: "Could not load appointments."
        });
    }
});


// ADD APPOINTMENT

app.post("/api/appointments", async (req, res) => {
    try {
        const customer = cleanText(req.body.customer);
        const car = cleanText(req.body.car);
        const date = req.body.date;
        const time = req.body.time;
        const service = cleanText(req.body.service);

        if (!customer || !car || !date || !time || !service) {
            return res.status(400).json({
                message: "Please enter all appointment details."
            });
        }

        if (!isValidDate(date)) {
            return res.status(400).json({
                message: "Please enter a valid appointment date."
            });
        }

        if (!isValidTime(time)) {
            return res.status(400).json({
                message: "Please enter a valid appointment time."
            });
        }

        // Prevent duplicate appointments
        const [existing] = await db.execute(
            `SELECT appointment_id FROM Appointments
             WHERE customer_name = ?
             AND car_model = ?
             AND appointment_date = ?
             AND appointment_time = ?
             AND service_name = ?`,
            [customer, car, date, time, service]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "This appointment already exists."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO Appointments
             (customer_name, car_model, appointment_date,
              appointment_time, service_name)
             VALUES (?, ?, ?, ?, ?)`,
            [customer, car, date, time, service]
        );

        res.status(201).json({
            message: "Appointment booked successfully!",
            appointment: {
                id: result.insertId,
                customer,
                car,
                date,
                time,
                service
            }
        });

    } catch (error) {
        console.error("Add Appointment Error:", error.message);

        res.status(500).json({
            message: "Could not save appointment."
        });
    }
});


// UPDATE APPOINTMENT

app.put("/api/appointments/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid appointment ID."
            });
        }

        const customer = cleanText(req.body.customer);
        const car = cleanText(req.body.car);
        const date = req.body.date;
        const time = req.body.time;
        const service = cleanText(req.body.service);

        if (!customer || !car || !date || !time || !service) {
            return res.status(400).json({
                message: "Please enter all appointment details."
            });
        }

        if (!isValidDate(date) || !isValidTime(time)) {
            return res.status(400).json({
                message: "Please enter a valid appointment date and time."
            });
        }

        const [existing] = await db.execute(
            `SELECT appointment_id FROM Appointments
             WHERE customer_name = ?
             AND car_model = ?
             AND appointment_date = ?
             AND appointment_time = ?
             AND service_name = ?
             AND appointment_id != ?`,
            [customer, car, date, time, service, id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "This appointment already exists."
            });
        }

        const [result] = await db.execute(
            `UPDATE Appointments
             SET customer_name = ?,
                 car_model = ?,
                 appointment_date = ?,
                 appointment_time = ?,
                 service_name = ?
             WHERE appointment_id = ?`,
            [customer, car, date, time, service, id]
        );

        if (result.affectedRows === 0) {
            const [check] = await db.execute(
                "SELECT appointment_id FROM Appointments WHERE appointment_id = ?",
                [id]
            );

            if (check.length === 0) {
                return res.status(404).json({
                    message: "Appointment not found."
                });
            }
        }

        res.json({
            message: "Appointment updated successfully!",
            appointment: {
                id,
                customer,
                car,
                date,
                time,
                service
            }
        });

    } catch (error) {
        console.error("Update Appointment Error:", error.message);

        res.status(500).json({
            message: "Could not update appointment."
        });
    }
});


// DELETE APPOINTMENT

app.delete("/api/appointments/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid appointment ID."
            });
        }

        const [result] = await db.execute(
            "DELETE FROM Appointments WHERE appointment_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        res.json({
            message: "Appointment deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Appointment Error:", error.message);

        res.status(500).json({
            message: "Could not delete appointment."
        });
    }
});


// =====================================
// REPAIRS API
// =====================================

// GET ALL REPAIRS

app.get("/api/repairs", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM Repairs ORDER BY repair_id DESC"
        );

        const repairs = rows.map(row => ({
            id: row.repair_id,
            customer: row.customer_name,
            car: row.car_model,
            plate: row.plate_number,
            status: row.repair_status,
            notes: row.repair_description,
            startDate: row.start_date
                ? String(row.start_date).slice(0, 10)
                : "",
            completionDate: row.completion_date
                ? String(row.completion_date).slice(0, 10)
                : ""
        }));

        res.json(repairs);

    } catch (error) {
        console.error("Get Repairs Error:", error.message);

        res.status(500).json({
            message: "Could not load repairs."
        });
    }
});


// ADD REPAIR

app.post("/api/repairs", async (req, res) => {
    try {
        const customer = cleanText(req.body.customer);
        const car = cleanText(req.body.car);
        const plate = cleanText(req.body.plate);
        const status = cleanText(req.body.status) || "Pending";
        const notes = cleanText(req.body.notes);

        if (!customer || !car || !plate) {
            return res.status(400).json({
                message: "Please enter customer, car and plate."
            });
        }

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid repair status."
            });
        }

        const [existing] = await db.execute(
            `SELECT repair_id FROM Repairs
             WHERE customer_name = ?
             AND car_model = ?
             AND plate_number = ?
             AND repair_description = ?
             AND repair_status = ?`,
            [customer, car, plate, notes, status]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "This repair already exists."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO Repairs
             (customer_name, car_model, plate_number,
              repair_description, repair_status, start_date)
             VALUES (?, ?, ?, ?, ?, CURDATE())`,
            [customer, car, plate, notes, status]
        );

        const newRepair = {
            id: result.insertId,
            customer,
            car,
            plate,
            status,
            notes
        };

        res.status(201).json({
            message: "Repair added successfully!",
            repair: newRepair
        });

    } catch (error) {
        console.error("Add Repair Error:", error.message);

        res.status(500).json({
            message: "Could not save repair."
        });
    }
});


// UPDATE REPAIR

app.put("/api/repairs/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid repair ID."
            });
        }

        const customer = cleanText(req.body.customer);
        const car = cleanText(req.body.car);
        const plate = cleanText(req.body.plate);
        const status = cleanText(req.body.status) || "Pending";
        const notes = cleanText(req.body.notes);

        if (!customer || !car || !plate) {
            return res.status(400).json({
                message: "Please enter customer, car and plate."
            });
        }

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid repair status."
            });
        }

        const [existing] = await db.execute(
            "SELECT repair_id FROM Repairs WHERE repair_id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Repair not found."
            });
        }

        await db.execute(
            `UPDATE Repairs
             SET customer_name = ?,
                 car_model = ?,
                 plate_number = ?,
                 repair_description = ?,
                 repair_status = ?,
                 completion_date = CASE
                    WHEN ? = 'Completed' THEN CURDATE()
                    ELSE NULL
                 END
             WHERE repair_id = ?`,
            [customer, car, plate, notes, status, status, id]
        );

        const updatedRepair = {
            id,
            customer,
            car,
            plate,
            status,
            notes
        };

        res.json({
            message: "Repair updated successfully!",
            repair: updatedRepair
        });

    } catch (error) {
        console.error("Update Repair Error:", error.message);

        res.status(500).json({
            message: "Could not update repair."
        });
    }
});


// DELETE REPAIR

app.delete("/api/repairs/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid repair ID."
            });
        }

        const [result] = await db.execute(
            "DELETE FROM Repairs WHERE repair_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Repair not found."
            });
        }

        res.json({
            message: "Repair deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Repair Error:", error.message);

        res.status(500).json({
            message: "Could not delete repair."
        });
    }
});


// =====================================
// PRICE LIST API
// =====================================

// GET ALL SERVICES

app.get("/api/prices", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM Services ORDER BY service_id DESC"
        );

        const prices = rows.map(row => ({
            id: row.service_id,
            service: row.service_name,
            price: Number(row.price)
        }));

        res.json(prices);

    } catch (error) {
        console.error("Get Prices Error:", error.message);

        res.status(500).json({
            message: "Could not load prices."
        });
    }
});


// ADD SERVICE

app.post("/api/prices", async (req, res) => {
    try {
        const service = cleanText(req.body.service);
        const price = req.body.price;

        if (!service || price === undefined || price === "") {
            return res.status(400).json({
                message: "Please enter service name and price."
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Please enter a valid price."
            });
        }

        const [existing] = await db.execute(
            `SELECT service_id FROM Services
             WHERE LOWER(service_name) = LOWER(?)`,
            [service]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "This service already exists."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO Services (service_name, price)
             VALUES (?, ?)`,
            [service, Number(price)]
        );

        res.status(201).json({
            message: "Service added successfully!",
            price: {
                id: result.insertId,
                service,
                price: Number(price)
            }
        });

    } catch (error) {
        console.error("Add Price Error:", error.message);

        res.status(500).json({
            message: "Could not save service."
        });
    }
});


// UPDATE SERVICE

app.put("/api/prices/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid service ID."
            });
        }

        const service = cleanText(req.body.service);
        const price = req.body.price;

        if (!service || price === undefined || price === "") {
            return res.status(400).json({
                message: "Please enter service name and price."
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Please enter a valid price."
            });
        }

        // Prevent duplicate service names, except the current service
        const [existing] = await db.execute(
            `SELECT service_id FROM Services
             WHERE LOWER(service_name) = LOWER(?)
             AND service_id != ?`,
            [service, id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "Another service already has this name."
            });
        }

        const [result] = await db.execute(
            `UPDATE Services
             SET service_name = ?, price = ?
             WHERE service_id = ?`,
            [service, Number(price), id]
        );

        if (result.affectedRows === 0) {
            const [check] = await db.execute(
                "SELECT service_id FROM Services WHERE service_id = ?",
                [id]
            );

            if (check.length === 0) {
                return res.status(404).json({
                    message: "Service not found."
                });
            }
        }

        res.json({
            message: "Service updated successfully!",
            price: {
                id,
                service,
                price: Number(price)
            }
        });

    } catch (error) {
        console.error("Update Price Error:", error.message);

        res.status(500).json({
            message: "Could not update service."
        });
    }
});


// DELETE SERVICE

app.delete("/api/prices/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid service ID."
            });
        }

        const [result] = await db.execute(
            "DELETE FROM Services WHERE service_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Service not found."
            });
        }

        res.json({
            message: "Service deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Price Error:", error.message);

        res.status(500).json({
            message: "Could not delete service."
        });
    }
});


// =====================================
// HANDLE INVALID JSON
// =====================================

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            message: "Invalid JSON request."
        });
    }

    console.error("Unexpected Server Error:", error.message);

    res.status(500).json({
        message: "An unexpected server error occurred."
    });
});

// =====================================
// 404 ERROR HANDLING
// =====================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API Route Not Found",
        path: req.originalUrl
    });
});


// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log(
        `AutoCare API is running at http://localhost:${PORT}`
    );
});

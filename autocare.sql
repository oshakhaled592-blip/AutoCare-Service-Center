
-- =====================================
-- AUTOCARE DATABASE
-- =====================================

CREATE DATABASE IF NOT EXISTS autocare_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE autocare_db;


-- =====================================
-- 1. CUSTOMERS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS customers (
    customer_id INT NOT NULL AUTO_INCREMENT,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    car_model VARCHAR(100) DEFAULT NULL,
    plate_number VARCHAR(30) DEFAULT NULL,
    next_service_date DATE DEFAULT NULL,
    PRIMARY KEY (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================
-- 2. SERVICES TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS services (
    service_id INT NOT NULL AUTO_INCREMENT,
    service_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (service_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================
-- 3. APPOINTMENTS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INT NOT NULL AUTO_INCREMENT,
    customer_id INT DEFAULT NULL,
    car_model VARCHAR(100) DEFAULT NULL,
    appointment_date DATE DEFAULT NULL,
    appointment_time TIME DEFAULT NULL,
    service_name VARCHAR(100) DEFAULT NULL,
    customer_name VARCHAR(100) DEFAULT NULL,
    PRIMARY KEY (appointment_id),
    KEY customer_id (customer_id),
    CONSTRAINT appointments_ibfk_1
        FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================
-- 4. REPAIRS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS repairs (
    repair_id INT NOT NULL AUTO_INCREMENT,
    customer_id INT DEFAULT NULL,
    car_model VARCHAR(100) DEFAULT NULL,
    plate_number VARCHAR(30) DEFAULT NULL,
    repair_description TEXT,
    repair_status VARCHAR(50) DEFAULT NULL,
    start_date DATE DEFAULT NULL,
    completion_date DATE DEFAULT NULL,
    customer_name VARCHAR(100) DEFAULT NULL,
    PRIMARY KEY (repair_id),
    KEY customer_id (customer_id),
    CONSTRAINT repairs_ibfk_1
        FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =====================================
-- SAMPLE DATA
-- =====================================

INSERT INTO customers
(customer_name, phone, car_model, plate_number, next_service_date)
VALUES
('Ahmed', '01000000001', 'Toyota Corolla', 'TEST001', '2027-01-10'),
('Karma', '01000000002', 'Mercedes', 'TEST002', '2027-02-15');


INSERT INTO services (service_name, price)
VALUES
('Oil Change', 500),
('Tire Replacement', 1200),
('Engine Inspection', 800);


-- =====================================
-- SAMPLE APPOINTMENTS
-- =====================================

INSERT INTO appointments
(customer_id, car_model, appointment_date,
 appointment_time, service_name, customer_name)
VALUES
(1, 'Toyota Corolla', '2027-01-10',
 '10:00:00', 'Oil Change', 'Ahmed');


-- =====================================
-- SAMPLE REPAIRS
-- =====================================

INSERT INTO repairs
(customer_id, car_model, plate_number,
 repair_description, repair_status, start_date, customer_name)
VALUES
(1, 'Toyota Corolla', 'TEST001',
 'Oil and filter replacement', 'In Progress',
 '2026-12-05', 'Ahmed');


-- =====================================
-- VERIFICATION
-- =====================================

SELECT * FROM customers;
SELECT * FROM services;
SELECT * FROM appointments;
SELECT * FROM repairs;

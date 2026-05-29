CREATE DATABASE IF NOT EXISTS visit_db;
USE visit_db;

CREATE TABLE IF NOT EXISTS visit (
  Visit_Date DATE NOT NULL,
  Patient_Name VARCHAR(100) NOT NULL,
  Date_of_Birth DATE NOT NULL,
  Complaint TEXT,
  Diagnosis TEXT,
  Payment_Method VARCHAR(50),
  Total_Amount DECIMAL(12,2) DEFAULT 0,
  Doctor_Name VARCHAR(100) NOT NULL,
  PRIMARY KEY (Visit_Date, Patient_Name, Date_of_Birth)
);

CREATE TABLE IF NOT EXISTS prescription_detail (
  Visit_Date DATE NOT NULL,
  Patient_Name VARCHAR(100) NOT NULL,
  Date_of_Birth DATE NOT NULL,
  Medicine_Name VARCHAR(150) NOT NULL,
  Factory_Name_First VARCHAR(100) NOT NULL,
  Factory_Name_Last VARCHAR(100) NOT NULL,
  Quantity_Medicine INT DEFAULT 1,
  Medicine_Noted TEXT,
  PRIMARY KEY (Visit_Date, Patient_Name, Date_of_Birth, Medicine_Name, Factory_Name_First, Factory_Name_Last),
  FOREIGN KEY (Visit_Date, Patient_Name, Date_of_Birth)
    REFERENCES visit(Visit_Date, Patient_Name, Date_of_Birth) ON DELETE CASCADE
);

INSERT IGNORE INTO visit VALUES
('2025-06-01', 'Andi Pratama', '1990-05-12', 'Demam tinggi dan sakit kepala', 'Infeksi Viral Akut', 'BPJS', 50000, 'dr. Ahmad Fauzi'),
('2025-06-02', 'Siti Rahayu', '1985-08-23', 'Batuk berdahak 3 hari', 'Bronkitis Akut', 'Umum', 150000, 'dr. Dewi Kusuma');

INSERT IGNORE INTO prescription_detail VALUES
('2025-06-01', 'Andi Pratama', '1990-05-12', 'Paracetamol 500mg', 'PT Kimia', 'Farma', 10, '3x sehari sesudah makan'),
('2025-06-02', 'Siti Rahayu', '1985-08-23', 'Amoxicillin 500mg', 'PT Kalbe', 'Farma', 15, '3x sehari habiskan');

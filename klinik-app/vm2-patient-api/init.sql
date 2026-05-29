CREATE DATABASE IF NOT EXISTS patient_db;
USE patient_db;

CREATE TABLE IF NOT EXISTS patient (
  Patient_Name VARCHAR(100) NOT NULL,
  Date_of_Birth DATE NOT NULL,
  Gender VARCHAR(20),
  Street_Address VARCHAR(255),
  District VARCHAR(100),
  City VARCHAR(100),
  Province VARCHAR(100),
  Phone_Number_Pat VARCHAR(20),
  PRIMARY KEY (Patient_Name, Date_of_Birth)
);

INSERT IGNORE INTO patient VALUES
('Andi Pratama', '1990-05-12', 'Laki-laki', 'Jl. Merdeka No.1', 'Gambir', 'Jakarta Pusat', 'DKI Jakarta', '081234567890'),
('Siti Rahayu', '1985-08-23', 'Perempuan', 'Jl. Sudirman No.5', 'Setiabudi', 'Jakarta Selatan', 'DKI Jakarta', '082345678901'),
('Budi Santoso', '1995-03-17', 'Laki-laki', 'Jl. Gatot Subroto No.10', 'Tanah Abang', 'Jakarta Pusat', 'DKI Jakarta', '083456789012');

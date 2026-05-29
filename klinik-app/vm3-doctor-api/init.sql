CREATE DATABASE IF NOT EXISTS doctor_db;
USE doctor_db;

CREATE TABLE IF NOT EXISTS doctor (
  Doctor_Name VARCHAR(100) NOT NULL,
  Specialization VARCHAR(100),
  Phone_Number_Doc VARCHAR(20),
  PRIMARY KEY (Doctor_Name)
);

INSERT IGNORE INTO doctor VALUES
('dr. Ahmad Fauzi', 'Umum', '081111222233'),
('dr. Dewi Kusuma', 'Spesialis Anak', '082222333344'),
('dr. Hendra Wijaya', 'Spesialis Jantung', '083333444455'),
('dr. Rina Sari', 'Spesialis Penyakit Dalam', '084444555566');

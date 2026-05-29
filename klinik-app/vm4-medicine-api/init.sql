CREATE DATABASE IF NOT EXISTS medicine_db;
USE medicine_db;

CREATE TABLE IF NOT EXISTS factory (
  Factory_Name_First VARCHAR(100) NOT NULL,
  Factory_Name_Last VARCHAR(100) NOT NULL,
  Factory_City VARCHAR(100),
  Factory_District VARCHAR(100),
  Factory_Province VARCHAR(100),
  Factory_Address VARCHAR(255),
  Fac_Phone_Number VARCHAR(20),
  PRIMARY KEY (Factory_Name_First, Factory_Name_Last)
);

CREATE TABLE IF NOT EXISTS medicine (
  Medicine_Name VARCHAR(150) NOT NULL,
  Medicine_Type VARCHAR(100),
  PRIMARY KEY (Medicine_Name)
);

CREATE TABLE IF NOT EXISTS detail_medicine (
  Medicine_Name VARCHAR(150) NOT NULL,
  Factory_Name_First VARCHAR(100) NOT NULL,
  Factory_Name_Last VARCHAR(100) NOT NULL,
  Medicine_Stock INT DEFAULT 0,
  Medicine_Price DECIMAL(12,2) DEFAULT 0,
  PRIMARY KEY (Medicine_Name, Factory_Name_First, Factory_Name_Last),
  FOREIGN KEY (Medicine_Name) REFERENCES medicine(Medicine_Name) ON DELETE CASCADE,
  FOREIGN KEY (Factory_Name_First, Factory_Name_Last) REFERENCES factory(Factory_Name_First, Factory_Name_Last) ON DELETE CASCADE
);

INSERT IGNORE INTO factory VALUES
('PT Kimia', 'Farma', 'Jakarta', 'Pulogadung', 'DKI Jakarta', 'Jl. Rawa Gelam III No.1', '02146817000'),
('PT Kalbe', 'Farma', 'Bekasi', 'Cikarang', 'Jawa Barat', 'Jl. MH. Thamrin Blok A3-1', '02189876543'),
('PT Dexa', 'Medica', 'Palembang', 'Gandus', 'Sumatera Selatan', 'Jl. Letjend Bambang Utoyo', '07115678901');

INSERT IGNORE INTO medicine VALUES
('Paracetamol 500mg', 'Analgesik & Antipiretik'),
('Amoxicillin 500mg', 'Antibiotik'),
('Omeprazole 20mg', 'Antasida'),
('Cetirizine 10mg', 'Antihistamin'),
('Metformin 500mg', 'Antidiabetik');

INSERT IGNORE INTO detail_medicine VALUES
('Paracetamol 500mg', 'PT Kimia', 'Farma', 500, 2500.00),
('Amoxicillin 500mg', 'PT Kalbe', 'Farma', 300, 5000.00),
('Omeprazole 20mg', 'PT Dexa', 'Medica', 200, 8500.00),
('Cetirizine 10mg', 'PT Kalbe', 'Farma', 400, 4500.00),
('Metformin 500mg', 'PT Kimia', 'Farma', 250, 3500.00);

# KlinikCare — Microservices Medical System
## Arsitektur 5 VM

```
VM1 (192.168.56.113) — Frontend (NodePort 30080 → pod port 80)
VM2 (192.168.56.114) — Patient  API + MySQL (NodePort 30081 → pod port 3001)
VM3 (192.168.56.115) — Doctor   API + MySQL (NodePort 30082 → pod port 3002)
VM4 (192.168.56.116) — Medicine API + MySQL (NodePort 30083 → pod port 3003)
VM5 (192.168.56.117) — Visit    API + MySQL (NodePort 30084 → pod port 3004)
```

## Struktur Folder

```
klinik-app/
├── vm1-frontend/        → Nginx + HTML/JS
├── vm2-patient-api/     → Node.js + MySQL
├── vm3-doctor-api/      → Node.js + MySQL
├── vm4-medicine-api/    → Node.js + MySQL
└── vm5-visit-api/       → Node.js + MySQL (calls .114 & .115)
```

## Login Credentials
- **Username:** admin
- **Password:** admin123

---

## Cara Build & Deploy per VM

### Semua VM — Langkah Umum
```bash
# Copy folder ke VM masing-masing via SCP
scp -r vm1-frontend/ user@192.168.56.113:~/

# Masuk ke VM
ssh user@192.168.56.113
```

---

### VM1 — Frontend (192.168.56.113)
```bash
cd vm1-frontend/

# Build Docker image
docker build -t klinik-frontend:latest .

# Jalankan container (test lokal)
docker run -d -p 80:80 --name frontend klinik-frontend:latest

# Kubernetes: build image lalu buat Pod manifest
# Contoh kubectl run (1 pod):
kubectl run frontend --image=klinik-frontend:latest --port=80
```

---

### VM2 — Patient API (192.168.56.114)
```bash
cd vm2-patient-api/

# 1. Jalankan MySQL terlebih dahulu
docker run -d \
  --name mysql-patient \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=patient_db \
  -p 3306:3306 \
  mysql:8.0

# 2. Inisialisasi schema
docker exec -i mysql-patient mysql -uroot -ppassword < init.sql

# 3. Build API image
docker build -t patient-api:latest .

# 4. Jalankan API
docker run -d \
  --name patient-api \
  --link mysql-patient:mysql \
  -e DB_HOST=mysql \
  -e DB_USER=root \
  -e DB_PASSWORD=password \
  -e DB_NAME=patient_db \
  -e PORT=3001 \
  -p 3001:3001 \
  patient-api:latest
```

---

### VM3 — Doctor API (192.168.56.115)
```bash
cd vm3-doctor-api/

docker run -d \
  --name mysql-doctor \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=doctor_db \
  -p 3306:3306 \
  mysql:8.0

docker exec -i mysql-doctor mysql -uroot -ppassword < init.sql

docker build -t doctor-api:latest .

docker run -d \
  --name doctor-api \
  --link mysql-doctor:mysql \
  -e DB_HOST=mysql \
  -e DB_USER=root \
  -e DB_PASSWORD=password \
  -e DB_NAME=doctor_db \
  -e PORT=3002 \
  -p 3002:3002 \
  doctor-api:latest
```

---

### VM4 — Medicine API (192.168.56.116)
```bash
cd vm4-medicine-api/

docker run -d \
  --name mysql-medicine \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=medicine_db \
  -p 3306:3306 \
  mysql:8.0

docker exec -i mysql-medicine mysql -uroot -ppassword < init.sql

docker build -t medicine-api:latest .

docker run -d \
  --name medicine-api \
  --link mysql-medicine:mysql \
  -e DB_HOST=mysql \
  -e DB_USER=root \
  -e DB_PASSWORD=password \
  -e DB_NAME=medicine_db \
  -e PORT=3003 \
  -p 3003:3003 \
  medicine-api:latest
```

---

### VM5 — Visit API (192.168.56.117)
```bash
cd vm5-visit-api/

docker run -d \
  --name mysql-visit \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=visit_db \
  -p 3306:3306 \
  mysql:8.0

docker exec -i mysql-visit mysql -uroot -ppassword < init.sql

docker build -t visit-api:latest .

docker run -d \
  --name visit-api \
  --link mysql-visit:mysql \
  -e DB_HOST=mysql \
  -e DB_USER=root \
  -e DB_PASSWORD=password \
  -e DB_NAME=visit_db \
  -e PORT=3004 \
  -e PATIENT_API_URL=http://192.168.56.114:30081 \
  -e DOCTOR_API_URL=http://192.168.56.115:30082 \
  -p 3004:3004 \
  visit-api:latest
```

---

## Variabel Environment Lengkap

| Variable           | Default                          | Keterangan            |
|--------------------|----------------------------------|-----------------------|
| DB_HOST            | localhost                        | Host MySQL            |
| DB_USER            | root                             | User MySQL            |
| DB_PASSWORD        | password                         | Password MySQL        |
| DB_NAME            | (per service)                    | Nama database         |
| PORT               | (3001-3004)                      | Port API              |
| PATIENT_API_URL    | http://192.168.56.114:30081      | (Visit API only)      |
| DOCTOR_API_URL     | http://192.168.56.115:30082      | (Visit API only)      |

## Health Check Endpoints
- GET /health → `{ "status": "ok", "service": "<name>" }`
- Patient: `http://192.168.56.114:30081/health`
- Doctor:  `http://192.168.56.115:30082/health`
- Medicine:`http://192.168.56.116:30083/health`
- Visit:   `http://192.168.56.117:30084/health`

# SpareSense – Predictive Life Monitoring System

SpareSense is an IoT-powered predictive life monitoring system for CNC machines.  
Each machine is mapped with a unique QR code that allows operators to instantly access its real-time health data, spares condition, alerts, maintenance logs, and component life predictions.

This project demonstrates how industrial machines can be monitored proactively using live sensor data, improving uptime and reducing unexpected breakdowns.

---

##  Dashboard Preview
### **Machine Overview**
<img width="1873" height="882" alt="image" src="https://github.com/user-attachments/assets/3784f481-cd48-4907-a365-10a83e4f996c" />

### **Critical Spares Status**

<img width="1860" height="632" alt="image" src="https://github.com/user-attachments/assets/29923ea6-7b31-4c18-9526-c80e07f2d0a3" />


### **Backup Spares & Maintenance Logs**
<img width="1824" height="599" alt="image" src="https://github.com/user-attachments/assets/8caf3a6d-f287-41aa-9443-d57f2e327266" />
<img width="1850" height="552" alt="image" src="https://github.com/user-attachments/assets/e6a19ba7-2555-4000-b40f-3693d6b1f186" />

---

##  Features

### 🔧 **Machine Monitoring**
- Running hours, cycles, load percentage  
- Next maintenance countdown  
- Machine online/offline status  

### 📦 **Predictive Spare Monitoring**
- Tracks wear-out life of components  
- Displays remaining lifespan in %  
- Shows last replacement date  
- Highlights critical spares needing attention  

### 🚨 **Alerts & Notifications**
- Life threshold alerts  
- Overload alerts  
- Replacement due reminders  
- Status badges (Sent / Pending)  

### 🔁 **Backup Spare Availability**
- Shows current usage vs. availability  
- Allows requesting backup spares  
- Indicates spares that require immediate restocking  

### 🛠️ **Maintenance History**
- Full timeline of previous maintenance activities  
- Technician details  
- Action taken + remarks  
- Filter and search options  
- Export as PDF  

### 📱 **QR Code Machine Access**
- Each machine is linked to a QR code  
- Scanning opens complete machine analytics instantly  
- For demo, one machine dashboard is implemented  

---

## 🧠 System Architecture
<img width="830" height="542" alt="image" src="https://github.com/user-attachments/assets/2d99cd7f-68e2-474d-bde7-96203723aa74" />

### Sensors Used
- MPU6050 (Vibration / Motion sensing)  
- DHT11 (Temperature / Humidity)  
- Current/Load inputs (via relays)  
- Other basic supporting modules  

---

## 🛠️ Tech Stack

### **Hardware & IoT**
- ESP8266  
- Arduino IDE  
- MPU6050  
- DHT11  
- Relays, connections, display  

### **Software**
- React.js  
- Firebase (Realtime Database)  
- MQTT  
- JavaScript  
- HTML & CSS  

### **No Backend Required**
All data is streamed from the microcontroller → MQTT → Firebase → React UI.  

---

## My Contributions

- Implemented **complete IoT hardware integration** using ESP8266, MPU6050, DHT11, and relays  
- Developed **MQTT communication flow** for live machine data streaming  
- Wrote firmware using **Arduino IDE** for real-time sensor processing  
- Integrated Firebase for storing live and historical machine data  
- Fixed and enhanced multiple **React dashboard components**  
- Improved UI responsiveness and chart rendering  
- Helped design spares monitoring logic and predictive percentage calculations  

---
## QR code
<img width="300" height="300" alt="image" src="https://github.com/user-attachments/assets/ed5eca9c-a3f0-4c83-843f-38290b1f0798" />

## Prototype link
https://spare-watchdog.vercel.app/




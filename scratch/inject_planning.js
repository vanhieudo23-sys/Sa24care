
const fs = require('fs');
const path = require('path');

const DATA_FILE = 'c:\\Users\\Dovan\\Downloads\\CareFlow\\src\\data\\year2026.ts';
const PLANNING_DATA_FILE = 'c:\\Users\\Dovan\\Downloads\\CareFlow\\scratch\\update_planning.json';

const employeeMapping = {
  "Cécile Cattin": "6954518a8bc7e8a7993ad996",
  "Bayo Fode": "695457c762eab695e9b1fa9a",
  "Emmanuela Joyce": "6954518a8bc7e8a7993ad992",
  "Tesnim Khlaf": "695911594d3ec9946564ce10",
  "Apolline Lussiez": "6954518a8bc7e8a7993ad994",
  "Sabine Amombo": "6954575ff97f9440ac869d1f",
  "Luam Mernigsteab": "69591211211f3faa38fb2c78",
  "Valérie Ename": "695487a24ff46a7407f02a55",
  "Ophélie Griselli": "695910b6b82a5dc31842fb92",
  "Kim Doyon": "695458698612bc42000039c6",
  "Van Hieu": "695439049611f853eb38c1e6",
  "Nadia Bessas": "69550d54b0d33b799caeef6f"
};

const planningData = JSON.parse(fs.readFileSync(PLANNING_DATA_FILE, 'utf8'));

let content = fs.readFileSync(DATA_FILE, 'utf8');
const match = content.match(/export const YEAR_2026_PRESTATIONS = (\[.*\]);/s);
if (!match) {
  console.error("Could not find YEAR_2026_PRESTATIONS in file");
  process.exit(1);
}

let prestations = JSON.parse(match[1]);

Object.entries(planningData).forEach(([date, employees]) => {
  Object.entries(employees).forEach(([name, status]) => {
    const employeeId = employeeMapping[name];
    if (!employeeId) {
       console.warn(`No mapping found for ${name}`);
       return;
    }

    if (status === 'T') {
      // If status is T, we ensure there's at least one prestation with no special code or code 'T'
      // If there are existing ones, we leave them.
      // If none, we could add a dummy one, but usually T means work exists.
      const existing = prestations.filter(p => p.date === date && p.employeeId === employeeId);
      if (existing.length === 0) {
        prestations.push({
          id: `manual_${date}_${employeeId}_T`,
          employeeId,
          employeeName: name,
          patientId: "dummy_patient",
          patientName: "Patient Divers",
          type: "soins",
          code: "",
          date,
          dayNumber: parseInt(date.split('-')[2]),
          startTime: "08:00",
          endTime: "08:30",
          durationMinutes: 30,
          status: "pending",
          kilometers: 0,
          notes: "Travail planifié"
        });
      } else {
        // Ensure no 'C', 'V', etc code is blocking
        existing.forEach(p => {
          if (['C', 'V', 'M', 'A', 'Ma', 'Mi', 'Ec', 'D', 'I'].includes(p.code)) {
            p.code = "";
          }
        });
      }
    } else if (status === '-') {
       // Remove all prestations for this day/employee
       prestations = prestations.filter(p => !(p.date === date && p.employeeId === employeeId));
    } else {
      // For C, V, M, etc.
      // We set the code for existing prestations or add a special "absence" prestation
      const existing = prestations.filter(p => p.date === date && p.employeeId === employeeId);
      if (existing.length > 0) {
        existing.forEach(p => {
          p.code = status;
          p.notes = `Statut: ${status}`;
        });
      } else {
        prestations.push({
          id: `manual_${date}_${employeeId}_${status}`,
          employeeId,
          employeeName: name,
          patientId: "absent",
          patientName: "ABSENT",
          type: "admin",
          code: status,
          date,
          dayNumber: parseInt(date.split('-')[2]),
          startTime: "00:00",
          endTime: "00:01",
          durationMinutes: 0,
          status: "pending",
          kilometers: 0,
          notes: `Statut ${status} (généré)`
        });
      }
    }
  });
});

const newContent = content.replace(/export const YEAR_2026_PRESTATIONS = \[.*\];/s, `export const YEAR_2026_PRESTATIONS = ${JSON.stringify(prestations, null, 2)};`);
fs.writeFileSync(DATA_FILE, newContent);
console.log("Planning data injected successfully.");

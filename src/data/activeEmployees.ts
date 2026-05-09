
export interface EmployeeData {
  id: string | number;
  firstName: string;
  lastName: string;
  hiringDate: string;
  endDate?: string;
  status: 'active' | 'inactive';
}

export const ACTIVE_EMPLOYEES: EmployeeData[] = [
  { id: 1, firstName: 'Van', lastName: 'Hieu', hiringDate: '2018-01-01', status: 'active' },
  { id: 2, firstName: 'Emmanuela', lastName: 'Joyce', hiringDate: '2020-03-01', status: 'active' },
  { id: 3, firstName: 'Apolline', lastName: 'Lussiez', hiringDate: '2021-06-01', status: 'active' },
  { id: 4, firstName: 'Cécile', lastName: 'Cattin', hiringDate: '2019-09-01', status: 'active' },
  { id: 5, firstName: 'Sabine', lastName: 'Amombo', hiringDate: '2022-01-01', status: 'active' },
  { id: 6, firstName: 'Bayo', lastName: 'Fode', hiringDate: '2022-06-01', status: 'active' },
  { id: 7, firstName: 'Kim', lastName: 'Doyon', hiringDate: '2021-03-01', status: 'active' },
  { id: 8, firstName: 'Valérie', lastName: 'Ename', hiringDate: '2023-01-01', status: 'active' },
  { id: 9, firstName: 'Nadia', lastName: 'Bessas', hiringDate: '2020-09-01', status: 'active' },
  { id: 10, firstName: 'Nadia', lastName: 'Djaouti', hiringDate: '2021-01-01', status: 'active' },
  { id: 12, firstName: 'Ophélie', lastName: 'Griselli', hiringDate: '2024-01-01', status: 'active' },
  { id: 13, firstName: 'Tesnim', lastName: 'Khlaf', hiringDate: '2024-06-01', status: 'active' },
  { id: 14, firstName: 'Luam', lastName: 'Mernigsteab', hiringDate: '2022-03-01', status: 'active' },
  { id: 15, firstName: 'Maya', lastName: '', hiringDate: '2025-01-01', status: 'active' },
  { id: 16, firstName: 'Lumturije', lastName: 'Qerimi', hiringDate: '2021-09-01', status: 'active' },
  { id: 17, firstName: 'Carole', lastName: 'Monnier', hiringDate: '2022-09-01', status: 'active' },
  { id: 18, firstName: 'Zeljka', lastName: 'Smiljkovic', hiringDate: '2019-03-01', status: 'active' },
  { id: 19, firstName: 'Hanaa', lastName: 'Sadeir', hiringDate: '2023-06-01', status: 'active' },
];

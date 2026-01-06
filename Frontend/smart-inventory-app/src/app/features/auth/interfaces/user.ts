export type UserRole = 
  | 'Admin'
  | 'SalesExecutive'
  | 'WarehouseManager'
  | 'FinanceOfficer'
  | 'Customer';

export interface User {
  id: string;  
  role: UserRole; 
}
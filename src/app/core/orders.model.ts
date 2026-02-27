
export interface Order {
  id?: number;
  timestamp: string;
  longitude: string;
  latitude: string;
  subtotal: number;
  taxRate: number;
  breakdowns: { [jurisdiction: string]: number };
  jurisdictions: string[];
  taxAmount: number;
  totalAmount: number;
}


export interface OrderOutput {
  id?: number;
  timestamp: string;
  longitude: string;
  latitude: string;
  subtotal: number;
}


export interface OrderImportResponse {
  order: Order;
}


export interface OrdersBulkImportResponse {
  orders: Order[];
  imported: number;
  failed: number;
  errors?: string[];
}

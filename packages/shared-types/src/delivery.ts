export interface DeliveryMethod {
  id: string;
  name: string;
  description?: string;
  price: number;
  freeFrom?: number;
  sortOrder: number;
  isActive: boolean;
}

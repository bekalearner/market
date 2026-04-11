export interface DeliveryMethod {
  id: string;
  name: string;
  description?: string;
  price: number;
  freeFrom?: number;
  requiresAddress: boolean;
  sortOrder: number;
  isActive: boolean;
}

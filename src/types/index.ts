export type UserRole = 'solicitante' | 'proveedor_servicio' | 'proveedor_insumos';

export type ServiceStatus = 'publicado' | 'en_evaluacion' | 'asignado' | 'completado' | 'cancelado';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  rating?: number;
  phone?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  address: string;
  city: string;
  preferredDate: string;
  status: ServiceStatus;
  solicitanteId: string;
  solicitanteName: string;
  createdAt: string;
  insumos: ServiceInsumo[];
  assignedQuoteId?: string;
}

export interface ServiceInsumo {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface Quote {
  id: string;
  serviceId: string;
  providerId: string;
  providerName: string;
  providerRating: number;
  price: number;
  deadline: number; // días
  details: string;
  createdAt: string;
  status: 'pendiente' | 'aceptada' | 'rechazada';
}

export interface Insumo {
  id: string;
  name: string;
  category: string;
  unit: string;
  unitPrice: number;
  stock: number;
  providerId: string;
}

export interface InsumoPack {
  id: string;
  name: string;
  serviceId: string;
  providerId: string;
  providerName: string;
  items: {
    insumoId: string;
    insumoName: string;
    quantity: number;
    unitPrice: number;
  }[];
  totalPrice: number;
  createdAt: string;
}

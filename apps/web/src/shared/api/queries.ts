import { api } from './client';

export type CreateOrderPayload = {
  firstName: string
  lastName: string
  phone: string
  email: string
  deliveryMethodId: string
  paymentMethodId: string
  deliveryAddress: string
  comment: string
  promoCode: string | null
  items: { productId: string; variantId?: string; quantity: number }[]
}

export type PromoValidatePayload = {
  code: string
  subtotal: number
  items: { productId: string; categoryId?: string; price?: number; quantity?: number }[]
}

export const categoryApi = {
  getTree: () => api.get('/categories').then((r) => r.data.data ?? r.data),
  getBySlug: (slug: string) => api.get(`/categories/${slug}`).then((r) => r.data.data ?? r.data),
};

export const productApi = {
  getHomepage: () => api.get('/products/homepage').then((r) => r.data.data ?? r.data),
  getList: (params: Record<string, string>) => api.get('/products', { params }).then((r) => r.data),
  getById: (id: string) => api.get(`/products/${id}`).then((r) => r.data.data ?? r.data),
  search: (params: Record<string, string>) => api.get('/search', { params }).then((r) => r.data),
};

export const bannerApi = {
  getList: (type?: string) => api.get('/banners', { params: type ? { type } : {} }).then((r) => r.data.data ?? r.data),
};

export const settingsApi = {
  get: () => api.get('/settings').then((r) => r.data.data ?? r.data),
};

export const deliveryApi = {
  getList: () => api.get('/delivery-methods').then((r) => r.data.data ?? r.data),
};

export const paymentApi = {
  getList: () => api.get('/payment-methods').then((r) => r.data.data ?? r.data),
};

export const orderApi = {
  create: (data: CreateOrderPayload) => api.post('/orders', data).then((r) => r.data.data ?? r.data),
  checkStatus: (orderNumber: string, phone: string) => api.get(`/orders/${orderNumber}/status`, { params: { phone } }).then((r) => r.data.data ?? r.data),
};

export const faqApi = {
  getList: () => api.get('/faq').then((r) => r.data.data ?? r.data),
};

export const promoApi = {
  validate: (data: PromoValidatePayload) => api.post('/promo/validate', data).then((r) => r.data.data ?? r.data),
};

import { 
  User, 
  Address, 
  WishlistItem, 
  Dress, 
  BookedSlot, 
  Jewellery, 
  Product, 
  Artist, 
  Booking, 
  Order, 
  Review, 
  Coupon, 
  LoyaltyTransaction, 
  ApiResponse, 
  PaginatedResponse 
} from '@nirali-sai/types';

// Base fetcher function
async function fetcher<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  const url = `${baseUrl}${endpoint}`;
  
  // Get JWT token from wherever it's stored (cookies, localStorage, etc.)
  // In a real app, you might use a cookie library or next-auth
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'X-App-Source': 'sasthik',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const responseData = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          code: response.status.toString(),
          message: responseData.message || response.statusText,
          details: responseData.details,
          timestamp: new Date().toISOString(),
          path: endpoint,
        },
        statusCode: response.status,
      };
    }

    return {
      success: true,
      data: responseData.data || responseData,
      message: responseData.message,
      statusCode: response.status,
    };
  } catch (error: any) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error.message || 'Network error occurred',
        timestamp: new Date().toISOString(),
        path: endpoint,
      },
      statusCode: 500,
    };
  }
}

// Auth API functions
export async function register(userData: { 
  name: string; 
  email: string; 
  phone: string; 
  password: string 
}): Promise<ApiResponse<{ user: User; token: string }>> {
  return fetcher('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export async function login(credentials: { 
  email: string; 
  password: string 
}): Promise<ApiResponse<{ user: User; token: string }>> {
  return fetcher('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function loginWithPhone(phone: string): Promise<ApiResponse<{ sessionId: string }>> {
  return fetcher('/auth/login/phone', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export async function loginWithGoogle(googleToken: string): Promise<ApiResponse<{ user: User; token: string }>> {
  return fetcher('/auth/login/google', {
    method: 'POST',
    body: JSON.stringify({ googleToken }),
  });
}

export async function refreshToken(): Promise<ApiResponse<{ token: string }>> {
  return fetcher('/auth/refresh-token', {
    method: 'POST',
  });
}

export async function logout(): Promise<ApiResponse<void>> {
  return fetcher('/auth/logout', {
    method: 'POST',
  });
}

export async function logoutAll(): Promise<ApiResponse<void>> {
  return fetcher('/auth/logout-all', {
    method: 'POST',
  });
}

export async function getMyProfile(): Promise<ApiResponse<User>> {
  return fetcher('/users/me');
}

export async function updateProfile(profileData: Partial<User>): Promise<ApiResponse<User>> {
  return fetcher('/users/me', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
}

// Boutique API functions
export async function getDresses(filters?: {
  category?: string;
  priceRange?: [number, number];
  colors?: string[];
  sizes?: string[];
  sort?: 'price-low' | 'price-high' | 'newest' | 'popular';
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Dress>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, String(value));
        }
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/dresses${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

export async function getDressBySlug(slug: string): Promise<ApiResponse<Dress>> {
  return fetcher(`/dresses/${slug}`);
}

export async function checkDressAvailability(
  dressId: string, 
  date: string
): Promise<ApiResponse<{ available: boolean; slots: BookedSlot[] }>> {
  return fetcher(`/dresses/${dressId}/availability?date=${date}`);
}

export async function createBooking(bookingData: {
  dressId: string;
  sizeId: string;
  startDate: string;
  endDate: string;
  addressId: string;
  specialRequests?: string;
}): Promise<ApiResponse<Booking>> {
  return fetcher('/bookings', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  });
}

export async function getMyBookings(filters?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Booking>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/bookings/me${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

export async function cancelBooking(bookingId: string): Promise<ApiResponse<Booking>> {
  return fetcher(`/bookings/${bookingId}`, {
    method: 'DELETE',
  });
}

export async function addToWishlist(dressId: string): Promise<ApiResponse<WishlistItem>> {
  return fetcher('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ productId: dressId }),
  });
}

// Bridal Jewels API functions
export async function getJewellery(filters?: {
  category?: string;
  type?: string;
  priceRange?: [number, number];
  material?: string;
  gemstone?: string;
  sort?: 'price-low' | 'price-high' | 'newest' | 'popular';
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Jewellery>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, String(value));
        }
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/jewellery${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

export async function getJewelleryById(jewelId: string): Promise<ApiResponse<Jewellery>> {
  return fetcher(`/jewellery/${jewelId}`);
}

export async function getMatchingJewellery(dressId: string): Promise<ApiResponse<Jewellery[]>> {
  return fetcher(`/jewellery/matching/${dressId}`);
}

export async function createJewelleryBooking(bookingData: {
  jewelleryIds: string[];
  eventDate: string;
  tryOnDate?: string;
  addressId: string;
  specialRequests?: string;
}): Promise<ApiResponse<Booking>> {
  return fetcher('/jewellery/bookings', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  });
}

// Sashti Sparkle API functions
export async function getProducts(filters?: {
  category?: string;
  search?: string;
  priceRange?: [number, number];
  brand?: string;
  sort?: 'price-low' | 'price-high' | 'newest' | 'popular';
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Product>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, String(value));
        }
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/products${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

export async function getProductBySlug(slug: string): Promise<ApiResponse<Product>> {
  return fetcher(`/products/${slug}`);
}

export async function createOrder(orderData: {
  items: Array<any>;
  shippingAddress: any;
  billingAddress: any;
  paymentMethod: string;
  subtotal: number;
  tax: number;
  shippingCost: number;
  discount: number;
  total: number;
  couponCode?: string;
  notes?: string;
  giftNote?: string;
  giftWrap?: boolean;
  courierPartner?: string;
}): Promise<ApiResponse<Order>> {
  return fetcher('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

export async function getMyOrders(filters?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Order>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/orders/my-orders${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

export async function getOrderById(id: string): Promise<ApiResponse<Order>> {
  return fetcher(`/orders/${id}`);
}

export async function trackOrderPublic(
  orderNumber: string,
  contact: string
): Promise<ApiResponse<any>> {
  const params = new URLSearchParams({ orderNumber, contact });
  return fetcher(`/orders/track?${params.toString()}`);
}

// Admin Order API functions
export async function getAllOrders(filters?: {
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Order>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  return fetcher(`/orders${queryString ? `?${queryString}` : ''}`);
}

export async function getOrderByIdAdmin(id: string): Promise<ApiResponse<Order>> {
  return fetcher(`/orders/${id}`);
}

export async function updateOrderStatus(id: string, data: { 
  status?: string; 
  message?: string; 
  updatedBy?: string;
  courierPartner?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
}): Promise<ApiResponse<Order>> {
  return fetcher(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function verifyOrderPayment(id: string, data: {
  transactionId: string;
  proofUrl?: string;
  verifiedBy?: string;
}): Promise<ApiResponse<Order>> {
  return fetcher(`/orders/${id}/verify-payment`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function bulkUpdateOrderStatus(data: {
  orderIds: string[];
  status: string;
  message?: string;
  updatedBy?: string;
}): Promise<ApiResponse<any>> {
  return fetcher('/orders/bulk-status', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function applyCoupon(code: string, cartTotal: number): Promise<ApiResponse<Coupon>> {
  return fetcher('/coupons/apply', {
    method: 'POST',
    body: JSON.stringify({ code, cartTotal }),
  });
}

export async function earnLoyaltyPoints(orderId: string): Promise<ApiResponse<LoyaltyTransaction>> {
  return fetcher('/loyalty/earn', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  });
}

// Tamilsmakeover API functions
export async function getArtists(filters?: {
  category?: string;
  specialization?: string;
  location?: string;
  minRating?: number;
  experience?: number;
  sort?: 'rating' | 'price-low' | 'price-high' | 'newest';
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Artist>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, String(value));
        }
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/artists${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

export async function getArtistBySlug(slug: string): Promise<ApiResponse<Artist>> {
  return fetcher(`/artists/${slug}`);
}

export async function getArtistAvailability(
  artistId: string, 
  month: string
): Promise<ApiResponse<Record<string, boolean>>> {
  return fetcher(`/artists/${artistId}/availability/${month}`);
}

export async function createAppointment(appointmentData: {
  artistId: string;
  date: string;
  startTime: string;
  endTime: string;
  serviceType: string;
  specialRequests?: string;
  addressId: string;
}): Promise<ApiResponse<Booking>> {
  return fetcher('/appointments', {
    method: 'POST',
    body: JSON.stringify(appointmentData),
  });
}

export async function submitConsultationForm(formData: {
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  budget: number;
  requirements: string;
  preferredArtist?: string;
}): Promise<ApiResponse<{ submissionId: string }>> {
  return fetcher('/consultations', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
}

export async function getMyAppointments(filters?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<PaginatedResponse<Booking>>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  const endpoint = `/appointments/me${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

// Reviews API functions
export async function submitReview(reviewData: {
  productId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  comment: string;
  productType: 'dress' | 'jewellery' | 'product' | 'artist';
}): Promise<ApiResponse<Review>> {
  return fetcher('/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewData),
  });
}

export async function getReviews(
  productId: string, 
  productType: 'dress' | 'jewellery' | 'product' | 'artist',
  filters?: {
    sortBy?: 'newest' | 'oldest' | 'highest-rated' | 'lowest-rated' | 'most-helpful';
    page?: number;
    limit?: number;
  }
): Promise<ApiResponse<PaginatedResponse<Review>>> {
  const params = new URLSearchParams();
  params.append('productId', productId);
  params.append('productType', productType);
  
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
  }
  
  const queryString = params.toString();
  const endpoint = `/reviews${queryString ? `?${queryString}` : ''}`;
  
  return fetcher(endpoint);
}

// Payments API functions
export async function createRazorpayOrder(
  orderId: string,
  guestAccessToken?: string
): Promise<ApiResponse<{
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  orderId: string;
  orderNumber: string;
}>> {
  return fetcher('/payments/razorpay/order', {
    method: 'POST',
    body: JSON.stringify({ orderId, guestAccessToken }),
  });
}

export async function verifyPayment(paymentData: {
  orderId: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  guestAccessToken?: string;
}): Promise<ApiResponse<{
  orderId: string;
  orderNumber: string;
  paymentStatus: string;
  total: number;
}>> {
  return fetcher('/payments/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
}

export async function requestOrderReturn(
  orderId: string,
  payload: { reason: string; note?: string }
): Promise<ApiResponse<Order>> {
  return fetcher(`/orders/${orderId}/request-return`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function refundOrderPayment(orderId: string): Promise<ApiResponse<{
  orderId: string;
  orderNumber: string;
  paymentStatus: string;
  status: string;
  razorpayRefundId?: string;
  refundAmount: number;
}>> {
  return fetcher('/payments/razorpay/refund', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  });
}

// Store Settings (Couriers & Payment Gateways)
export interface CourierPartnerConfig {
  id: string;
  name: string;
  code: string;
  trackingUrlTemplate: string;
  baseRate: number;
  estimatedDays: string;
  isActive: boolean;
}

export interface PaymentGatewayConfig {
  id: string;
  name: string;
  provider: 'razorpay' | 'cashfree' | 'phonepe' | 'upi_manual' | 'card' | 'cod';
  publicKey?: string;
  label: string;
  description?: string;
  isActive: boolean;
  minOrderAmount: number;
  maxOrderAmount: number;
}

export type FestiveThemeId =
  | 'none'
  | 'diwali'
  | 'new_year'
  | 'pongal'
  | 'valentines'
  | 'akshaya_tritiya'
  | 'navratri'
  | 'wedding'
  | 'christmas';

export interface FestiveThemeConfig {
  activeTheme: FestiveThemeId;
  customBannerText?: string;
  intensity: 'subtle' | 'festive';
}

export interface StoreSettingsData {
  courierPartners: CourierPartnerConfig[];
  paymentGateways: PaymentGatewayConfig[];
  shippingConfig: {
    freeShippingThreshold: number;
    defaultShippingCost: number;
  };
  festiveTheme?: FestiveThemeConfig;
}

export async function getPublicStoreSettings(): Promise<ApiResponse<StoreSettingsData>> {
  return fetcher('/settings/public', { cache: 'no-store' });
}

export async function getAdminStoreSettings(): Promise<ApiResponse<StoreSettingsData>> {
  return fetcher('/settings');
}

export async function updateAdminStoreSettings(
  payload: Partial<StoreSettingsData>
): Promise<ApiResponse<StoreSettingsData>> {
  return fetcher('/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// Admin Coupon Helpers
export interface CouponConfig {
  _id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

export async function getAdminCoupons(): Promise<ApiResponse<CouponConfig[]>> {
  return fetcher('/coupons');
}

export async function createAdminCoupon(payload: {
  code: string;
  description?: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  expiresAt?: string;
}): Promise<ApiResponse<CouponConfig>> {
  return fetcher('/coupons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function toggleAdminCoupon(id: string): Promise<ApiResponse<CouponConfig>> {
  return fetcher(`/coupons/${id}/toggle`, {
    method: 'PATCH',
  });
}

export async function deleteAdminCoupon(id: string): Promise<ApiResponse<void>> {
  return fetcher(`/coupons/${id}`, {
    method: 'DELETE',
  });
}

export default fetcher;
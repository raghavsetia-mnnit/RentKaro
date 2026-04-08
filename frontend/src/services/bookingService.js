import api from './api';

export const bookingService = {
  createBooking: (data) => api.post('/bookings/create', data),
  getUserBookings: (role) => api.get('/bookings/my-bookings', { params: { role } }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  updateBookingStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
  getBookingRequests: () => api.get('/bookings/requests'),
  rateBooking: (id, rating, review, ratedBy) =>
    api.post(`/bookings/${id}/rate`, { rating, review, ratedBy }),
};

export default bookingService;

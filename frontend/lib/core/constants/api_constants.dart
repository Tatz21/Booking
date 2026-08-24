class ApiConstants {
  // Base URL pointing to NestJS API
  static const String baseUrl = 'http://localhost:3000/api/v1';

  // Auth
  static const String authMe = '/auth/me';

  // Business
  static const String business = '/business';
  static String publicBusiness(String slug) => '/public/businesses/$slug';
  static String publicAvailability(String slug) => '/public/businesses/$slug/availability';
  static String publicBook(String slug) => '/public/businesses/$slug/appointments';

  // Staff & Services
  static const String staff = '/staff';
  static const String services = '/services';
  static const String availability = '/availability';
  static const String businessHours = '/availability/business-hours';

  // Appointments & Customers
  static const String appointments = '/appointments';
  static String cancelAppointment(String id) => '/appointments/$id/cancel';
  static const String customers = '/customers';

  // Payments
  static const String createPaymentOrder = '/payments/create-order';
  static const String verifyPayment = '/payments/verify';
}

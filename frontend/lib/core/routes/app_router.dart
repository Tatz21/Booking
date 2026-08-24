import 'package:go_router/go_router.dart';
import '../layout/app_shell.dart';
import '../../features/auth/login_screen.dart';
import '../../features/business/business_setup_screen.dart';
import '../../features/dashboard/dashboard_screen.dart';
import '../../features/appointments/appointments_list_screen.dart';
import '../../features/analytics/analytics_screen.dart';
import '../../features/services/services_screen.dart';
import '../../features/staff/staff_screen.dart';
import '../../features/availability/availability_screen.dart';
import '../../features/customers/customers_screen.dart';
import '../../features/notifications/notifications_screen.dart';
import '../../features/booking/booking_screen.dart';

GoRouter createRouter(bool isAuthenticated, bool hasBusiness) {
  return GoRouter(
    initialLocation: isAuthenticated
        ? (hasBusiness ? '/dashboard' : '/business/setup')
        : '/login',
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/business/setup',
        builder: (context, state) => const BusinessSetupScreen(),
      ),
      // Public Customer Booking Route (No Shell)
      GoRoute(
        path: '/book/:slug',
        builder: (context, state) {
          final slug = state.pathParameters['slug'] ?? '';
          return PublicBookingScreen(slug: slug);
        },
      ),
      // Authenticated Business Portal Shell
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const DashboardScreen(),
          ),
          GoRoute(
            path: '/appointments',
            builder: (context, state) => const AppointmentsListScreen(),
          ),
          GoRoute(
            path: '/analytics',
            builder: (context, state) => const AnalyticsScreen(),
          ),
          GoRoute(
            path: '/services',
            builder: (context, state) => const ServicesScreen(),
          ),
          GoRoute(
            path: '/staff',
            builder: (context, state) => const StaffScreen(),
          ),
          GoRoute(
            path: '/availability',
            builder: (context, state) => const AvailabilityScreen(),
          ),
          GoRoute(
            path: '/customers',
            builder: (context, state) => const CustomersScreen(),
          ),
          GoRoute(
            path: '/notifications',
            builder: (context, state) => const NotificationsScreen(),
          ),
        ],
      ),
    ],
  );
}

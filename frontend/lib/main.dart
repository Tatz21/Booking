import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme/app_theme.dart';
import 'core/routes/app_router.dart';
import 'features/auth/auth_provider.dart';
import 'features/business/business_provider.dart';
import 'features/services/services_provider.dart';
import 'features/staff/staff_provider.dart';
import 'features/dashboard/appointments_provider.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const BookingApp());
}

class BookingApp extends StatefulWidget {
  const BookingApp({super.key});

  @override
  State<BookingApp> createState() => _BookingAppState();
}

class _BookingAppState extends State<BookingApp> {
  late final AuthProvider _authProvider;
  late final BusinessProvider _businessProvider;
  late final ServicesProvider _servicesProvider;
  late final StaffProvider _staffProvider;
  late final AppointmentsProvider _appointmentsProvider;

  @override
  void initState() {
    super.initState();
    _authProvider = AuthProvider();
    _businessProvider = BusinessProvider();
    _servicesProvider = ServicesProvider();
    _staffProvider = StaffProvider();
    _appointmentsProvider = AppointmentsProvider();

    _authProvider.init();
  }

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: _authProvider),
        ChangeNotifierProvider.value(value: _businessProvider),
        ChangeNotifierProvider.value(value: _servicesProvider),
        ChangeNotifierProvider.value(value: _staffProvider),
        ChangeNotifierProvider.value(value: _appointmentsProvider),
      ],
      child: Consumer<AuthProvider>(
        builder: (context, auth, _) {
          final hasBusiness = auth.memberships.isNotEmpty;
          final router = createRouter(auth.isAuthenticated, hasBusiness);

          return MaterialApp.router(
            title: 'BookWise - Appointment Booking',
            debugShowCheckedModeBanner: false,
            theme: AppTheme.lightTheme,
            routerConfig: router,
          );
        },
      ),
    );
  }
}

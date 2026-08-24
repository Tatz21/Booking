import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'appointments_provider.dart';
import '../business/business_provider.dart';
import '../auth/auth_provider.dart';
import '../../core/theme/app_theme.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  DateTime _selectedDate = DateTime.now();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadDashboardData();
    });
  }

  void _loadDashboardData() {
    context.read<BusinessProvider>().fetchMyBusiness();
    final startOfDay = DateTime(_selectedDate.year, _selectedDate.month, _selectedDate.day).toUtc().toIso8601String();
    final endOfDay = DateTime(_selectedDate.year, _selectedDate.month, _selectedDate.day, 23, 59, 59).toUtc().toIso8601String();
    context.read<AppointmentsProvider>().fetchAppointments(dateFrom: startOfDay, dateTo: endOfDay);
  }

  void _showCancelDialog(String appointmentId) {
    final reasonController = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text('Cancel Appointment'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Are you sure you want to cancel this booking? This will reopen the time slot for new customers.'),
            const SizedBox(height: 14),
            TextField(
              controller: reasonController,
              decoration: const InputDecoration(
                labelText: 'Reason (Optional)',
                hintText: 'Customer requested cancellation',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Back')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppTheme.error),
            onPressed: () async {
              Navigator.pop(ctx);
              await context.read<AppointmentsProvider>().cancelAppointment(appointmentId, reasonController.text.trim());
            },
            child: const Text('Confirm Cancel'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final business = context.watch<BusinessProvider>().business;
    final appointmentsProvider = context.watch<AppointmentsProvider>();
    final appointments = appointmentsProvider.appointments;

    final todayFormatted = DateFormat('EEEE, MMM d, yyyy').format(_selectedDate);
    final slug = business?['slug'] ?? '';
    final publicBookingUrl = 'http://localhost:3000/book/$slug';

    // Summary counts
    final confirmedCount = appointments.where((a) => a['status'] == 'CONFIRMED').length;
    final completedCount = appointments.where((a) => a['status'] == 'COMPLETED').length;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: AppTheme.plumAccent.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Icon(Icons.calendar_month, color: AppTheme.plumAccent, size: 20),
            ),
            const SizedBox(width: 12),
            Text(business?['name'] ?? 'Dashboard'),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Refresh Agenda',
            onPressed: _loadDashboardData,
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Sign Out',
            onPressed: () async {
              await context.read<AuthProvider>().logout();
              if (context.mounted) context.go('/login');
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Public Booking Banner
            if (slug.isNotEmpty)
              Container(
                margin: const EdgeInsets.only(bottom: 24),
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF2B253A), Color(0xFF5D3E6B)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(
                      color: AppTheme.primary.withValues(alpha: 0.18),
                      blurRadius: 20,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Icon(Icons.public, color: Colors.white, size: 28),
                    ),
                    const SizedBox(width: 18),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Public Booking Link Active',
                            style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 16),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            publicBookingUrl,
                            style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontSize: 13),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: AppTheme.primary,
                        elevation: 0,
                      ),
                      icon: const Icon(Icons.copy, size: 16),
                      label: const Text('Copy Link'),
                      onPressed: () {
                        Clipboard.setData(ClipboardData(text: publicBookingUrl));
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Booking URL copied to clipboard!')),
                        );
                      },
                    ),
                    const SizedBox(width: 10),
                    OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.white,
                        side: const BorderSide(color: Colors.white60),
                      ),
                      icon: const Icon(Icons.open_in_new, size: 16),
                      label: const Text('Preview Page'),
                      onPressed: () {
                        context.push('/book/$slug');
                      },
                    ),
                  ],
                ),
              ),

            // Quick Metrics Row (Stitch design system)
            Row(
              children: [
                Expanded(
                  child: _buildMetricCard(
                    title: "Today's Bookings",
                    value: "${appointments.length}",
                    icon: Icons.event_note,
                    color: AppTheme.softBlue,
                    textColor: AppTheme.softBlueText,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _buildMetricCard(
                    title: 'Confirmed',
                    value: '$confirmedCount',
                    icon: Icons.check_circle_outline,
                    color: AppTheme.mutedMint,
                    textColor: AppTheme.mutedMintText,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _buildMetricCard(
                    title: 'Completed',
                    value: '$completedCount',
                    icon: Icons.task_alt,
                    color: AppTheme.subtlePeach,
                    textColor: AppTheme.subtlePeachText,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Navigation quick bar
            Row(
              children: [
                ElevatedButton.icon(
                  onPressed: () => context.push('/services'),
                  icon: const Icon(Icons.spa, size: 18),
                  label: const Text('Manage Services'),
                ),
                const SizedBox(width: 14),
                OutlinedButton.icon(
                  onPressed: () => context.push('/staff'),
                  icon: const Icon(Icons.people_alt, size: 18),
                  label: const Text('Manage Staff / Providers'),
                ),
              ],
            ),
            const SizedBox(height: 28),

            // Date picker & Agenda header
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Appointments Agenda', style: Theme.of(context).textTheme.titleLarge),
                    Text(todayFormatted, style: Theme.of(context).textTheme.bodyMedium),
                  ],
                ),
                Row(
                  children: [
                    OutlinedButton.icon(
                      icon: const Icon(Icons.chevron_left),
                      label: const Text('Prev'),
                      onPressed: () {
                        setState(() {
                          _selectedDate = _selectedDate.subtract(const Duration(days: 1));
                        });
                        _loadDashboardData();
                      },
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                      onPressed: () {
                        setState(() {
                          _selectedDate = DateTime.now();
                        });
                        _loadDashboardData();
                      },
                      child: const Text('Today'),
                    ),
                    const SizedBox(width: 8),
                    OutlinedButton.icon(
                      icon: const Icon(Icons.chevron_right),
                      label: const Text('Next'),
                      onPressed: () {
                        setState(() {
                          _selectedDate = _selectedDate.add(const Duration(days: 1));
                        });
                        _loadDashboardData();
                      },
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 16),

            // Appointments List
            if (appointmentsProvider.isLoading)
              const Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator()))
            else if (appointments.isEmpty)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(48),
                  child: Center(
                    child: Column(
                      children: [
                        Icon(Icons.event_available, size: 64, color: Colors.grey[300]),
                        const SizedBox(height: 16),
                        Text('No appointments for this date', style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 8),
                        Text('Share your public booking link to receive client appointments.', style: Theme.of(context).textTheme.bodyMedium),
                      ],
                    ),
                  ),
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: appointments.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (ctx, idx) {
                  final appt = appointments[idx];
                  final rawStart = appt['startAt'];
                  final startAt = rawStart is String ? (DateTime.tryParse(rawStart) ?? DateTime.now()).toLocal() : DateTime.now();

                  final status = appt['status'] ?? 'CONFIRMED';
                  final price = ((appt['priceMinor'] ?? 0) as num) / 100;

                  Color badgeBg = AppTheme.softBlue;
                  Color badgeText = AppTheme.softBlueText;
                  if (status == 'CONFIRMED') {
                    badgeBg = AppTheme.mutedMint;
                    badgeText = AppTheme.mutedMintText;
                  } else if (status == 'COMPLETED') {
                    badgeBg = AppTheme.surfaceContainer;
                    badgeText = AppTheme.charcoalText;
                  } else if (status == 'CANCELLED') {
                    badgeBg = AppTheme.errorContainer;
                    badgeText = AppTheme.error;
                  }

                  return Card(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Row(
                        children: [
                          // Time box
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                            decoration: BoxDecoration(
                              color: AppTheme.surfaceContainerLow,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: const Color(0xFFEBE9E4)),
                            ),
                            child: Column(
                              children: [
                                Text(
                                  DateFormat('hh:mm').format(startAt),
                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18, color: AppTheme.charcoalText),
                                ),
                                Text(
                                  DateFormat('a').format(startAt),
                                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12, color: AppTheme.textMuted),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 20),

                          // Details
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Text(
                                      appt['customer']?['name'] ?? 'Customer',
                                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16),
                                    ),
                                    const SizedBox(width: 10),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                      decoration: BoxDecoration(
                                        color: badgeBg,
                                        borderRadius: BorderRadius.circular(9999), // Pill status badge
                                      ),
                                      child: Text(
                                        status,
                                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: badgeText),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  '✂️ ${appt['service']?['name'] ?? 'Service'}  •  👤 Provider: ${appt['staff']?['name'] ?? 'Any'}  •  💰 ₹${price.toStringAsFixed(2)}',
                                  style: const TextStyle(color: AppTheme.textMuted, fontSize: 14),
                                ),
                                if (appt['customer']?['phone'] != null || appt['customer']?['email'] != null)
                                  Padding(
                                    padding: const EdgeInsets.only(top: 4),
                                    child: Text(
                                      '📞 ${appt['customer']?['phone'] ?? ''}  ✉️ ${appt['customer']?['email'] ?? ''}',
                                      style: const TextStyle(color: AppTheme.textMuted, fontSize: 13),
                                    ),
                                  ),
                              ],
                            ),
                          ),

                          // Action Buttons
                          if (status != 'CANCELLED' && status != 'COMPLETED')
                            Row(
                              children: [
                                IconButton(
                                  icon: const Icon(Icons.check_circle_outline, color: Color(0xFF166534)),
                                  tooltip: 'Mark Completed',
                                  onPressed: () {
                                    appointmentsProvider.updateStatus(appt['id'], 'COMPLETED');
                                  },
                                ),
                                IconButton(
                                  icon: const Icon(Icons.cancel_outlined, color: AppTheme.error),
                                  tooltip: 'Cancel Booking',
                                  onPressed: () => _showCancelDialog(appt['id']),
                                ),
                              ],
                            ),
                        ],
                      ),
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricCard({
    required String title,
    required String value,
    required IconData icon,
    required Color color,
    required Color textColor,
  }) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(icon, color: textColor, size: 24),
            ),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontSize: 13, color: AppTheme.textMuted, fontWeight: FontWeight.w500)),
                const SizedBox(height: 4),
                Text(value, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: AppTheme.charcoalText)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

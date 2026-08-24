import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../dashboard/appointments_provider.dart';
import '../../core/theme/app_theme.dart';

class AppointmentsListScreen extends StatefulWidget {
  const AppointmentsListScreen({super.key});

  @override
  State<AppointmentsListScreen> createState() => _AppointmentsListScreenState();
}

class _AppointmentsListScreenState extends State<AppointmentsListScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppointmentsProvider>().fetchAppointments();
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final appointmentsProvider = context.watch<AppointmentsProvider>();
    final allAppointments = appointmentsProvider.appointments;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('All Appointments & Bookings'),
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppTheme.plumAccent,
          unselectedLabelColor: AppTheme.textMuted,
          indicatorColor: AppTheme.plumAccent,
          tabs: const [
            Tab(text: 'All Bookings'),
            Tab(text: 'Confirmed'),
            Tab(text: 'Completed'),
            Tab(text: 'Cancelled'),
          ],
          onTap: (_) => setState(() {}),
        ),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 20, 24, 8),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                child: TextField(
                  decoration: const InputDecoration(
                    hintText: 'Search by customer name, service, or provider...',
                    prefixIcon: Icon(Icons.search),
                    border: InputBorder.none,
                    enabledBorder: InputBorder.none,
                    focusedBorder: InputBorder.none,
                    fillColor: Colors.transparent,
                  ),
                  onChanged: (val) => setState(() => _searchQuery = val),
                ),
              ),
            ),
          ),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildAppointmentsList(allAppointments, null),
                _buildAppointmentsList(allAppointments, 'CONFIRMED'),
                _buildAppointmentsList(allAppointments, 'COMPLETED'),
                _buildAppointmentsList(allAppointments, 'CANCELLED'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAppointmentsList(List<dynamic> appointments, String? statusFilter) {
    final filtered = appointments.where((a) {
      if (statusFilter != null && a['status'] != statusFilter) return false;
      if (_searchQuery.isNotEmpty) {
        final query = _searchQuery.toLowerCase();
        final cName = (a['customer']?['name'] ?? '').toString().toLowerCase();
        final sName = (a['service']?['name'] ?? '').toString().toLowerCase();
        final stName = (a['staff']?['name'] ?? '').toString().toLowerCase();
        if (!cName.contains(query) && !sName.contains(query) && !stName.contains(query)) {
          return false;
        }
      }
      return true;
    }).toList();

    if (filtered.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.event_busy, size: 64, color: Colors.grey[300]),
            const SizedBox(height: 16),
            Text('No appointments found', style: Theme.of(context).textTheme.titleLarge),
          ],
        ),
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.all(24),
      itemCount: filtered.length,
      separatorBuilder: (context, index) => const SizedBox(height: 12),
      itemBuilder: (ctx, idx) {
        final appt = filtered[idx];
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
                        DateFormat('MMM d').format(startAt),
                        style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: AppTheme.charcoalText),
                      ),
                      Text(
                        DateFormat('hh:mm a').format(startAt),
                        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12, color: AppTheme.textMuted),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 20),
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
                              borderRadius: BorderRadius.circular(9999),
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
                        '✂️ ${appt['service']?['name'] ?? 'Service'}  •  👤 ${appt['staff']?['name'] ?? 'Any'}  •  💰 ₹${price.toStringAsFixed(2)}',
                        style: const TextStyle(color: AppTheme.textMuted, fontSize: 14),
                      ),
                    ],
                  ),
                ),
                if (status == 'CONFIRMED')
                  PopupMenuButton<String>(
                    onSelected: (val) {
                      if (val == 'COMPLETE') {
                        context.read<AppointmentsProvider>().updateStatus(appt['id'], 'COMPLETED');
                      } else if (val == 'CANCEL') {
                        context.read<AppointmentsProvider>().cancelAppointment(appt['id'], 'Customer cancelled');
                      }
                    },
                    itemBuilder: (context) => [
                      const PopupMenuItem(value: 'COMPLETE', child: Text('Mark Completed')),
                      const PopupMenuItem(value: 'CANCEL', child: Text('Cancel Appointment')),
                    ],
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}

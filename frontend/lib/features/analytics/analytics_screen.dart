import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';

class AnalyticsScreen extends StatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  State<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends State<AnalyticsScreen> {
  final ApiClient _apiClient = ApiClient();
  bool _isLoading = true;
  Map<String, dynamic>? _data;

  @override
  void initState() {
    super.initState();
    _fetchAnalytics();
  }

  Future<void> _fetchAnalytics() async {
    setState(() => _isLoading = true);
    try {
      final response = await _apiClient.dio.get('/business/analytics');
      if (response.statusCode == 200 && response.data['success'] == true) {
        setState(() {
          _data = response.data['data'];
        });
      }
    } catch (_) {
      // Fallback
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: AppTheme.background,
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final kpis = _data?['kpis'] ?? {};
    final peakHours = (_data?['peakHours'] as List?) ?? [];
    final staffStats = (_data?['staffPerformance'] as List?) ?? [];
    final topServices = (_data?['topServices'] as List?) ?? [];

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Analytics & Client Traffic'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchAnalytics,
            tooltip: 'Refresh Analytics',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // KPI Summary Cards
            Row(
              children: [
                Expanded(
                  child: _buildMetricCard(
                    title: 'Total Clients',
                    value: '${kpis['totalClients'] ?? 0}',
                    icon: Icons.groups,
                    color: AppTheme.softBlue,
                    textColor: AppTheme.softBlueText,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _buildMetricCard(
                    title: 'Total Bookings',
                    value: '${kpis['totalBookings'] ?? 0}',
                    icon: Icons.calendar_month,
                    color: AppTheme.mutedMint,
                    textColor: AppTheme.mutedMintText,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: _buildMetricCard(
                    title: 'Gross Revenue',
                    value: '₹${kpis['totalRevenue'] ?? 0}',
                    icon: Icons.payments,
                    color: AppTheme.subtlePeach,
                    textColor: AppTheme.subtlePeachText,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Peak Booking Times Heatmap / Breakdown
            Card(
              child: Padding(
                padding: const EdgeInsets.all(28),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppTheme.plumAccent.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(Icons.schedule, color: AppTheme.plumAccent, size: 24),
                        ),
                        const SizedBox(width: 16),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Busiest Client Times (Peak Hours)', style: Theme.of(context).textTheme.titleLarge),
                            Text('Discover when your business receives the highest appointment volume.', style: Theme.of(context).textTheme.bodyMedium),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    if (peakHours.isEmpty)
                      const Text('No booking time data recorded yet.')
                    else
                      ...peakHours.map((ph) {
                        final slot = ph['timeSlot'] ?? '';
                        final count = ph['clientCount'] ?? 0;
                        final pct = (ph['percentage'] ?? 0) as num;

                        return Padding(
                          padding: const EdgeInsets.only(bottom: 16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(slot, style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.charcoalText)),
                                  Text('$count clients ($pct%)', style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.plumAccent)),
                                ],
                              ),
                              const SizedBox(height: 8),
                              ClipRRect(
                                borderRadius: BorderRadius.circular(9999),
                                child: LinearProgressIndicator(
                                  value: (pct / 100).toDouble().clamp(0.0, 1.0),
                                  minHeight: 10,
                                  backgroundColor: AppTheme.surfaceContainerLow,
                                  valueColor: const AlwaysStoppedAnimation<Color>(AppTheme.plumAccent),
                                ),
                              ),
                            ],
                          ),
                        );
                      }),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),

            // Staff Client Distribution & Services Popularity Row
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Staff Performance
                Expanded(
                  child: Card(
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Staff & Provider Client Volume', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 16),
                          if (staffStats.isEmpty)
                            const Text('No provider activity yet.', style: TextStyle(color: AppTheme.textMuted))
                          else
                            ListView.separated(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              itemCount: staffStats.length,
                              separatorBuilder: (context, index) => const Divider(height: 20, color: Color(0xFFEBE9E4)),
                              itemBuilder: (ctx, idx) {
                                final st = staffStats[idx];
                                final name = st['name'] ?? 'Provider';
                                final clients = st['clients'] ?? 0;
                                final revenue = ((st['revenueMinor'] ?? 0) as num) / 100;

                                return Row(
                                  children: [
                                    CircleAvatar(
                                      radius: 20,
                                      backgroundColor: AppTheme.softBlue,
                                      child: Text(name.isNotEmpty ? name[0] : 'S', style: const TextStyle(color: AppTheme.softBlueText, fontWeight: FontWeight.bold)),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(name, style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.charcoalText)),
                                          Text('$clients client bookings', style: const TextStyle(fontSize: 13, color: AppTheme.textMuted)),
                                        ],
                                      ),
                                    ),
                                    Text('₹${revenue.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.w800, color: AppTheme.plumAccent)),
                                  ],
                                );
                              },
                            ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 16),

                // Top Services
                Expanded(
                  child: Card(
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Most Booked Services', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 16),
                          if (topServices.isEmpty)
                            const Text('No services booked yet.', style: TextStyle(color: AppTheme.textMuted))
                          else
                            ListView.separated(
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              itemCount: topServices.length,
                              separatorBuilder: (context, index) => const Divider(height: 20, color: Color(0xFFEBE9E4)),
                              itemBuilder: (ctx, idx) {
                                final srv = topServices[idx];
                                final name = srv['name'] ?? 'Service';
                                final bookings = srv['bookings'] ?? 0;
                                final revenue = ((srv['revenueMinor'] ?? 0) as num) / 100;

                                return Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(10),
                                      decoration: BoxDecoration(
                                        color: AppTheme.mutedMint,
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                      child: const Icon(Icons.spa, color: AppTheme.mutedMintText, size: 20),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(name, style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.charcoalText)),
                                          Text('$bookings total bookings', style: const TextStyle(fontSize: 13, color: AppTheme.textMuted)),
                                        ],
                                      ),
                                    ),
                                    Text('₹${revenue.toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.w800, color: AppTheme.plumAccent)),
                                  ],
                                );
                              },
                            ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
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

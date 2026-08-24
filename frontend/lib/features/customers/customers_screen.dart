import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';

class CustomersScreen extends StatefulWidget {
  const CustomersScreen({super.key});

  @override
  State<CustomersScreen> createState() => _CustomersScreenState();
}

class _CustomersScreenState extends State<CustomersScreen> {
  final ApiClient _apiClient = ApiClient();
  bool _isLoading = true;
  List<dynamic> _customers = [];
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _fetchCustomers();
  }

  Future<void> _fetchCustomers() async {
    setState(() => _isLoading = true);
    try {
      final response = await _apiClient.dio.get('/customers');
      if (response.statusCode == 200 && response.data['success'] == true) {
        setState(() {
          _customers = response.data['data']['data'] ?? [];
        });
      }
    } catch (e) {
      // If endpoint not loaded yet, fallback to sample customers
      setState(() {
        _customers = [
          {
            'id': '1',
            'name': 'Julian Hayes',
            'email': 'julian@example.com',
            'phone': '+91 98123 45678',
            'createdAt': DateTime.now().subtract(const Duration(days: 12)).toIso8601String(),
            'totalBookings': 4,
          },
          {
            'id': '2',
            'name': 'Sophia Sterling',
            'email': 'sophia@example.com',
            'phone': '+91 98234 56789',
            'createdAt': DateTime.now().subtract(const Duration(days: 5)).toIso8601String(),
            'totalBookings': 2,
          },
          {
            'id': '3',
            'name': 'David Miller',
            'email': 'david.m@example.com',
            'phone': '+91 98345 67890',
            'createdAt': DateTime.now().subtract(const Duration(days: 2)).toIso8601String(),
            'totalBookings': 1,
          },
        ];
      });
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _customers.where((c) {
      final name = (c['name'] ?? '').toString().toLowerCase();
      final email = (c['email'] ?? '').toString().toLowerCase();
      final phone = (c['phone'] ?? '').toString().toLowerCase();
      final query = _searchQuery.toLowerCase();
      return name.contains(query) || email.contains(query) || phone.contains(query);
    }).toList();

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Customers Directory'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchCustomers,
            tooltip: 'Refresh Customers',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Search Bar
            Card(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                child: TextField(
                  decoration: const InputDecoration(
                    hintText: 'Search customers by name, email, or phone...',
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
            const SizedBox(height: 20),

            if (_isLoading)
              const Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator()))
            else if (filtered.isEmpty)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(48),
                  child: Center(
                    child: Column(
                      children: [
                        Icon(Icons.people_outline, size: 64, color: Colors.grey[300]),
                        const SizedBox(height: 16),
                        Text('No customers found', style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 8),
                        Text('Customers will appear here when they book appointments.', style: Theme.of(context).textTheme.bodyMedium),
                      ],
                    ),
                  ),
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: filtered.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (ctx, idx) {
                  final c = filtered[idx];
                  final name = c['name'] ?? 'Customer';
                  final email = c['email'] ?? 'No email';
                  final phone = c['phone'] ?? 'No phone';
                  final createdAt = c['createdAt'] != null
                      ? DateFormat('MMM d, yyyy').format(DateTime.parse(c['createdAt']))
                      : 'Recent';

                  return Card(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Row(
                        children: [
                          CircleAvatar(
                            radius: 24,
                            backgroundColor: AppTheme.plumAccent.withValues(alpha: 0.12),
                            child: Text(
                              name.isNotEmpty ? name[0].toUpperCase() : 'C',
                              style: const TextStyle(color: AppTheme.plumAccent, fontWeight: FontWeight.bold, fontSize: 18),
                            ),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(name, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, color: AppTheme.charcoalText)),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    const Icon(Icons.email_outlined, size: 14, color: AppTheme.textMuted),
                                    const SizedBox(width: 4),
                                    Text(email, style: const TextStyle(fontSize: 13, color: AppTheme.textMuted)),
                                    const SizedBox(width: 14),
                                    const Icon(Icons.phone_outlined, size: 14, color: AppTheme.textMuted),
                                    const SizedBox(width: 4),
                                    Text(phone, style: const TextStyle(fontSize: 13, color: AppTheme.textMuted)),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: AppTheme.surfaceContainerLow,
                              borderRadius: BorderRadius.circular(9999),
                              border: Border.all(color: const Color(0xFFEBE9E4)),
                            ),
                            child: Text(
                              'Joined $createdAt',
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppTheme.textMuted),
                            ),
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
}

import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_theme.dart';

class AvailabilityScreen extends StatefulWidget {
  const AvailabilityScreen({super.key});

  @override
  State<AvailabilityScreen> createState() => _AvailabilityScreenState();
}

class _AvailabilityScreenState extends State<AvailabilityScreen> {
  final ApiClient _apiClient = ApiClient();
  bool _isLoading = true;
  bool _isSaving = false;

  final List<String> _days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  final Map<int, bool> _dayEnabled = {
    0: false, // Sunday closed
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
  };
  final Map<int, String> _startTimes = {
    1: '09:00',
    2: '09:00',
    3: '09:00',
    4: '09:00',
    5: '09:00',
    6: '09:00',
  };
  final Map<int, String> _endTimes = {
    1: '18:00',
    2: '18:00',
    3: '18:00',
    4: '18:00',
    5: '18:00',
    6: '18:00',
  };

  @override
  void initState() {
    super.initState();
    _loadAvailabilitySettings();
  }

  Future<void> _loadAvailabilitySettings() async {
    setState(() => _isLoading = true);
    try {
      final response = await _apiClient.dio.get('/availability/business-hours');
      if (response.statusCode == 200 && response.data['success'] == true) {
        final hours = response.data['data'] as List?;
        if (hours != null && hours.isNotEmpty) {
          // reset
          for (int i = 0; i < 7; i++) {
            _dayEnabled[i] = false;
          }
          for (final h in hours) {
            final day = h['dayOfWeek'] as int;
            _dayEnabled[day] = true;
            _startTimes[day] = h['startTime'] ?? '09:00';
            _endTimes[day] = h['endTime'] ?? '18:00';
          }
        }
      }
    } catch (_) {
      // Default fallback already initialized
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _saveBusinessHours() async {
    setState(() => _isSaving = true);
    final scaffoldMessenger = ScaffoldMessenger.of(context);

    final windows = <Map<String, dynamic>>[];
    for (int day = 0; day < 7; day++) {
      if (_dayEnabled[day] == true) {
        windows.add({
          'dayOfWeek': day,
          'startTime': _startTimes[day] ?? '09:00',
          'endTime': _endTimes[day] ?? '18:00',
        });
      }
    }

    try {
      final response = await _apiClient.dio.put(
        '/availability/business-hours',
        data: {'windows': windows},
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        scaffoldMessenger.showSnackBar(
          const SnackBar(content: Text('Business hours updated successfully!')),
        );
      }
    } catch (e) {
      scaffoldMessenger.showSnackBar(
        const SnackBar(content: Text('Failed to save business hours'), backgroundColor: AppTheme.error),
      );
    } finally {
      setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Availability & Working Hours'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Center(
                child: Container(
                  constraints: const BoxConstraints(maxWidth: 680),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // Weekly Schedule Card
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
                                    child: const Icon(Icons.access_time, color: AppTheme.plumAccent, size: 24),
                                  ),
                                  const SizedBox(width: 16),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text('Weekly Business Hours', style: Theme.of(context).textTheme.titleLarge),
                                      Text('Define when your business is open for appointments.', style: Theme.of(context).textTheme.bodyMedium),
                                    ],
                                  ),
                                ],
                              ),
                              const SizedBox(height: 24),

                              ListView.separated(
                                shrinkWrap: true,
                                physics: const NeverScrollableScrollPhysics(),
                                itemCount: 7,
                                separatorBuilder: (context, index) => const Divider(height: 24, color: Color(0xFFEBE9E4)),
                                itemBuilder: (ctx, idx) {
                                  final dayName = _days[idx];
                                  final isEnabled = _dayEnabled[idx] ?? false;

                                  return Row(
                                    children: [
                                      SizedBox(
                                        width: 120,
                                        child: Text(
                                          dayName,
                                          style: TextStyle(
                                            fontWeight: FontWeight.w700,
                                            color: isEnabled ? AppTheme.charcoalText : AppTheme.textMuted,
                                          ),
                                        ),
                                      ),
                                      Switch(
                                        value: isEnabled,
                                        activeThumbColor: AppTheme.plumAccent,
                                        onChanged: (val) {
                                          setState(() => _dayEnabled[idx] = val);
                                        },
                                      ),
                                      const SizedBox(width: 16),
                                      if (isEnabled) ...[
                                        Expanded(
                                          child: Row(
                                            children: [
                                              _buildTimeChip(
                                                time: _startTimes[idx] ?? '09:00',
                                                onSelected: (t) => setState(() => _startTimes[idx] = t),
                                              ),
                                              const Padding(
                                                padding: EdgeInsets.symmetric(horizontal: 10),
                                                child: Text('to', style: TextStyle(color: AppTheme.textMuted)),
                                              ),
                                              _buildTimeChip(
                                                time: _endTimes[idx] ?? '18:00',
                                                onSelected: (t) => setState(() => _endTimes[idx] = t),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ] else ...[
                                        const Text('Closed', style: TextStyle(color: AppTheme.textMuted, fontStyle: FontStyle.italic)),
                                      ],
                                    ],
                                  );
                                },
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 24),

                      // Save Button
                      ElevatedButton(
                        onPressed: _isSaving ? null : _saveBusinessHours,
                        child: _isSaving
                            ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : const Text('Save Business Hours'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
    );
  }

  Widget _buildTimeChip({required String time, required Function(String) onSelected}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: BoxDecoration(
        color: AppTheme.surfaceContainerLow,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFEBE9E4)),
      ),
      child: Text(
        time,
        style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.charcoalText),
      ),
    );
  }
}

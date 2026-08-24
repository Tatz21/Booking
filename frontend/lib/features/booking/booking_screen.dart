import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';
import '../../core/theme/app_theme.dart';

class PublicBookingScreen extends StatefulWidget {
  final String slug;
  const PublicBookingScreen({super.key, required this.slug});

  @override
  State<PublicBookingScreen> createState() => _PublicBookingScreenState();
}

class _PublicBookingScreenState extends State<PublicBookingScreen> {
  final ApiClient _apiClient = ApiClient();

  bool _isLoadingBusiness = true;
  String? _errorMessage;
  Map<String, dynamic>? _business;

  // Booking state
  Map<String, dynamic>? _selectedService;
  Map<String, dynamic>? _selectedStaff; // null = Any
  DateTime _selectedDate = DateTime.now().add(const Duration(days: 1));
  List<dynamic> _availableSlots = [];
  bool _isLoadingSlots = false;
  Map<String, dynamic>? _selectedSlot;

  // Contact form
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _notesController = TextEditingController();

  bool _isSubmitting = false;
  Map<String, dynamic>? _confirmedAppointment;

  @override
  void initState() {
    super.initState();
    _loadBusinessProfile();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _loadBusinessProfile() async {
    setState(() {
      _isLoadingBusiness = true;
      _errorMessage = null;
    });

    try {
      final response = await _apiClient.dio.get(ApiConstants.publicBusiness(widget.slug));
      if (response.statusCode == 200 && response.data['success'] == true) {
        _business = response.data['data'];
        final services = _business?['services'] as List?;
        if (services != null && services.isNotEmpty) {
          _selectedService = services[0];
          _loadAvailability();
        }
      }
    } catch (e) {
      _errorMessage = 'Business not found or currently unavailable';
    } finally {
      setState(() {
        _isLoadingBusiness = false;
      });
    }
  }

  Future<void> _loadAvailability() async {
    if (_selectedService == null) return;

    setState(() {
      _isLoadingSlots = true;
      _selectedSlot = null;
    });

    try {
      final dateStr = DateFormat('yyyy-MM-dd').format(_selectedDate);
      final queryParams = <String, dynamic>{
        'date': dateStr,
        'serviceId': _selectedService!['id'],
      };
      if (_selectedStaff != null) {
        queryParams['staffId'] = _selectedStaff!['id'];
      }

      final response = await _apiClient.dio.get(
        ApiConstants.publicAvailability(widget.slug),
        queryParameters: queryParams,
      );

      if (response.statusCode == 200 && response.data['success'] == true) {
        setState(() {
          _availableSlots = response.data['data']['slots'] ?? [];
        });
      }
    } catch (e) {
      _availableSlots = [];
    } finally {
      setState(() {
        _isLoadingSlots = false;
      });
    }
  }

  Future<void> _submitBooking() async {
    if (!_formKey.currentState!.validate() || _selectedSlot == null || _selectedService == null) return;

    setState(() {
      _isSubmitting = true;
    });

    final scaffoldMessenger = ScaffoldMessenger.of(context);

    try {
      final staffId = _selectedStaff?['id'] ?? (_selectedSlot!['staff'] as List).firstOrNull?['id'];

      final response = await _apiClient.dio.post(
        ApiConstants.publicBook(widget.slug),
        data: {
          'serviceId': _selectedService!['id'],
          'staffId': staffId,
          'startAt': _selectedSlot!['startAt'],
          'customerName': _nameController.text.trim(),
          'customerEmail': _emailController.text.trim().isNotEmpty ? _emailController.text.trim() : null,
          'customerPhone': _phoneController.text.trim().isNotEmpty ? _phoneController.text.trim() : null,
          'customerNotes': _notesController.text.trim().isNotEmpty ? _notesController.text.trim() : null,
        },
      );

      if (response.statusCode == 201 && response.data['success'] == true) {
        setState(() {
          _confirmedAppointment = response.data['data'];
        });
      }
    } catch (e) {
      scaffoldMessenger.showSnackBar(
        SnackBar(
          content: Text(e.toString()),
          backgroundColor: AppTheme.error,
        ),
      );
      _loadAvailability();
    } finally {
      setState(() {
        _isSubmitting = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoadingBusiness) {
      return const Scaffold(
        backgroundColor: AppTheme.background,
        body: Center(child: CircularProgressIndicator()),
      );
    }

    if (_errorMessage != null || _business == null) {
      return Scaffold(
        backgroundColor: AppTheme.background,
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: AppTheme.error),
              const SizedBox(height: 16),
              Text(_errorMessage ?? 'Business not found', style: Theme.of(context).textTheme.titleLarge),
            ],
          ),
        ),
      );
    }

    // Confirmation Screen (Stitch Serene Design)
    if (_confirmedAppointment != null) {
      final appt = _confirmedAppointment!;
      final rawStart = appt['startAt'];
      final startAt = rawStart is String ? (DateTime.tryParse(rawStart) ?? DateTime.now()).toLocal() : DateTime.now();
      final price = ((appt['priceMinor'] ?? 0) as num) / 100;

      return Scaffold(
        backgroundColor: AppTheme.background,
        body: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Container(
              constraints: const BoxConstraints(maxWidth: 540),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(36),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: const BoxDecoration(
                          color: AppTheme.mutedMint,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.check_circle, color: AppTheme.mutedMintText, size: 54),
                      ),
                      const SizedBox(height: 20),
                      Text(
                        'Appointment Confirmed!',
                        style: Theme.of(context).textTheme.displayMedium,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Your appointment at ${_business!['name']} has been scheduled.',
                        style: Theme.of(context).textTheme.bodyMedium,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 28),
                      Container(
                        padding: const EdgeInsets.all(22),
                        decoration: BoxDecoration(
                          color: AppTheme.surfaceContainerLow,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: const Color(0xFFEBE9E4)),
                        ),
                        child: Column(
                          children: [
                            _buildSummaryRow('Service', appt['service']?['name'] ?? ''),
                            const Divider(height: 20, color: Color(0xFFEBE9E4)),
                            _buildSummaryRow('Provider', appt['staff']?['name'] ?? 'Assigned Staff'),
                            const Divider(height: 20, color: Color(0xFFEBE9E4)),
                            _buildSummaryRow('Date & Time', DateFormat('EEEE, MMM d, yyyy • hh:mm a').format(startAt)),
                            const Divider(height: 20, color: Color(0xFFEBE9E4)),
                            _buildSummaryRow('Total Price', '₹${price.toStringAsFixed(2)}'),
                            const Divider(height: 20, color: Color(0xFFEBE9E4)),
                            _buildSummaryRow('Booking ID', appt['id'].toString().substring(0, 8).toUpperCase()),
                          ],
                        ),
                      ),
                      const SizedBox(height: 28),
                      ElevatedButton(
                        onPressed: () {
                          setState(() {
                            _confirmedAppointment = null;
                            _selectedSlot = null;
                          });
                          _loadAvailability();
                        },
                        child: const Text('Book Another Appointment'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    }

    final services = (_business!['services'] as List?) ?? [];
    final staffList = (_business!['staff'] as List?) ?? [];

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: Text(_business!['name'] ?? 'Book Appointment'),
        centerTitle: true,
      ),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Container(
            constraints: const BoxConstraints(maxWidth: 680),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Business Header Card
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: AppTheme.plumAccent.withValues(alpha: 0.1),
                                borderRadius: BorderRadius.circular(18),
                              ),
                              child: const Icon(Icons.spa_outlined, color: AppTheme.plumAccent, size: 32),
                            ),
                            const SizedBox(width: 18),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(_business!['name'] ?? '', style: Theme.of(context).textTheme.displayMedium),
                                  const SizedBox(height: 2),
                                  Text(
                                    _business!['businessType'] ?? '',
                                    style: const TextStyle(color: AppTheme.plumAccent, fontWeight: FontWeight.w700),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        if (_business!['description'] != null) ...[
                          const SizedBox(height: 14),
                          Text(_business!['description'], style: Theme.of(context).textTheme.bodyMedium),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),

                // Step 1: Select Service
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('1. Choose Service', style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 16),
                        if (services.isEmpty)
                          const Text('No services currently available for booking.')
                        else
                          ListView.separated(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: services.length,
                            separatorBuilder: (context, index) => const SizedBox(height: 10),
                            itemBuilder: (ctx, idx) {
                              final s = services[idx];
                              final isSelected = _selectedService?['id'] == s['id'];
                              final price = ((s['priceMinor'] ?? 0) as num) / 100;

                              return InkWell(
                                onTap: () {
                                  setState(() {
                                    _selectedService = s;
                                    _selectedStaff = null;
                                  });
                                  _loadAvailability();
                                },
                                borderRadius: BorderRadius.circular(18),
                                child: Container(
                                  padding: const EdgeInsets.all(18),
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(18),
                                    border: Border.all(
                                      color: isSelected ? AppTheme.plumAccent : const Color(0xFFEBE9E4),
                                      width: isSelected ? 2 : 1,
                                    ),
                                    color: isSelected ? AppTheme.plumAccent.withValues(alpha: 0.04) : Colors.white,
                                  ),
                                  child: Row(
                                    children: [
                                      Icon(
                                        isSelected ? Icons.check_circle : Icons.radio_button_unchecked,
                                        color: isSelected ? AppTheme.plumAccent : Colors.grey,
                                      ),
                                      const SizedBox(width: 14),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(s['name'] ?? '', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, color: AppTheme.charcoalText)),
                                            if (s['description'] != null)
                                              Text(s['description'], style: const TextStyle(fontSize: 13, color: AppTheme.textMuted)),
                                          ],
                                        ),
                                      ),
                                      Column(
                                        crossAxisAlignment: CrossAxisAlignment.end,
                                        children: [
                                          Text('₹${price.toStringAsFixed(2)}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: AppTheme.charcoalText)),
                                          Text('${s['durationMinutes']} mins', style: const TextStyle(fontSize: 12, color: AppTheme.textMuted)),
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
                ),
                const SizedBox(height: 20),

                // Step 2: Select Provider (Optional)
                if (staffList.isNotEmpty)
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('2. Select Staff / Provider (Optional)', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 16),
                          Wrap(
                            spacing: 10,
                            runSpacing: 10,
                            children: [
                              ChoiceChip(
                                shape: const StadiumBorder(),
                                label: const Text('Any Available Provider'),
                                selected: _selectedStaff == null,
                                onSelected: (sel) {
                                  if (sel) {
                                    setState(() => _selectedStaff = null);
                                    _loadAvailability();
                                  }
                                },
                              ),
                              ...staffList.map((st) {
                                final isSel = _selectedStaff?['id'] == st['id'];
                                return ChoiceChip(
                                  shape: const StadiumBorder(),
                                  avatar: CircleAvatar(
                                    backgroundColor: isSel ? Colors.white : AppTheme.plumAccent.withValues(alpha: 0.15),
                                    child: Text((st['name'] ?? 'S')[0], style: TextStyle(fontSize: 12, color: isSel ? AppTheme.plumAccent : AppTheme.charcoalText)),
                                  ),
                                  label: Text(st['name'] ?? ''),
                                  selected: isSel,
                                  onSelected: (sel) {
                                    setState(() => _selectedStaff = sel ? st : null);
                                    _loadAvailability();
                                  },
                                );
                              }),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                const SizedBox(height: 20),

                // Step 3: Date & Slot Picker
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('3. Select Date & Time', style: Theme.of(context).textTheme.titleLarge),
                            OutlinedButton.icon(
                              icon: const Icon(Icons.calendar_month, size: 16),
                              label: Text(DateFormat('MMM d, yyyy').format(_selectedDate)),
                              onPressed: () async {
                                final picked = await showDatePicker(
                                  context: context,
                                  initialDate: _selectedDate,
                                  firstDate: DateTime.now(),
                                  lastDate: DateTime.now().add(const Duration(days: 60)),
                                );
                                if (picked != null) {
                                  setState(() => _selectedDate = picked);
                                  _loadAvailability();
                                }
                              },
                            ),
                          ],
                        ),
                        const SizedBox(height: 18),
                        if (_isLoadingSlots)
                          const Center(child: Padding(padding: EdgeInsets.all(24), child: CircularProgressIndicator()))
                        else if (_availableSlots.isEmpty)
                          Container(
                            padding: const EdgeInsets.all(20),
                            decoration: BoxDecoration(
                              color: AppTheme.subtlePeach,
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: const Row(
                              children: [
                                Icon(Icons.info_outline, color: AppTheme.subtlePeachText),
                                SizedBox(width: 12),
                                Expanded(child: Text('No available slots for this date. Please pick another date.')),
                              ],
                            ),
                          )
                        else
                          Wrap(
                            spacing: 10,
                            runSpacing: 10,
                            children: _availableSlots.map((slot) {
                              final isSelected = _selectedSlot?['startAt'] == slot['startAt'];
                              return ChoiceChip(
                                shape: const StadiumBorder(), // Pill time chips per Stitch design
                                label: Text(
                                  slot['startTimeFormatted'] ?? '',
                                  style: TextStyle(
                                    fontWeight: FontWeight.w700,
                                    color: isSelected ? Colors.white : AppTheme.charcoalText,
                                  ),
                                ),
                                selected: isSelected,
                                selectedColor: AppTheme.plumAccent,
                                onSelected: (sel) {
                                  setState(() => _selectedSlot = sel ? slot : null);
                                },
                              );
                            }).toList(),
                          ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 20),

                // Step 4: Contact Details
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(28),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('4. Your Information', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 18),
                          TextFormField(
                            controller: _nameController,
                            decoration: const InputDecoration(
                              labelText: 'Your Full Name *',
                              prefixIcon: Icon(Icons.person_outline),
                            ),
                            validator: (v) => v == null || v.trim().isEmpty ? 'Please enter your name' : null,
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            decoration: const InputDecoration(
                              labelText: 'Email Address (For booking confirmation)',
                              prefixIcon: Icon(Icons.email_outlined),
                            ),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _phoneController,
                            keyboardType: TextInputType.phone,
                            decoration: const InputDecoration(
                              labelText: 'Phone Number',
                              prefixIcon: Icon(Icons.phone_outlined),
                            ),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _notesController,
                            maxLines: 2,
                            decoration: const InputDecoration(
                              labelText: 'Special Requests or Notes (Optional)',
                              prefixIcon: Icon(Icons.notes_outlined),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 32),

                // Confirm CTA
                ElevatedButton(
                  onPressed: _isSubmitting || _selectedSlot == null ? null : _submitBooking,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 20),
                  ),
                  child: _isSubmitting
                      ? const SizedBox(
                          height: 24,
                          width: 24,
                          child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                        )
                      : Text(
                          _selectedSlot == null ? 'Select a Time Slot to Continue' : 'Confirm & Book Appointment',
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                        ),
                ),
                const SizedBox(height: 40),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSummaryRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(color: AppTheme.textMuted)),
        Text(value, style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.charcoalText)),
      ],
    );
  }
}

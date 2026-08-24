import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'business_provider.dart';
import '../auth/auth_provider.dart';
import '../../core/theme/app_theme.dart';

class BusinessSetupScreen extends StatefulWidget {
  const BusinessSetupScreen({super.key});

  @override
  State<BusinessSetupScreen> createState() => _BusinessSetupScreenState();
}

class _BusinessSetupScreenState extends State<BusinessSetupScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _slugController = TextEditingController();
  final _descController = TextEditingController();
  String _selectedType = 'Barber / Salon';
  String _selectedCurrency = 'INR';

  final List<String> _businessTypes = [
    'Barber / Salon',
    'Clinic / Medical',
    'Photographer',
    'Consultant / Coach',
    'Spa & Wellness',
    'Other Professional',
  ];

  @override
  void dispose() {
    _nameController.dispose();
    _slugController.dispose();
    _descController.dispose();
    super.dispose();
  }

  void _generateSlug(String name) {
    final slug = name
        .toLowerCase()
        .replaceAll(RegExp(r'[^a-z0-9\s-]'), '')
        .replaceAll(RegExp(r'\s+'), '-');
    _slugController.text = slug;
  }

  Future<void> _handleSubmit() async {
    if (!_formKey.currentState!.validate()) return;

    final businessProvider = context.read<BusinessProvider>();
    final authProvider = context.read<AuthProvider>();

    final success = await businessProvider.createBusiness(
      name: _nameController.text.trim(),
      slug: _slugController.text.trim(),
      businessType: _selectedType,
      description: _descController.text.trim().isNotEmpty ? _descController.text.trim() : null,
      currency: _selectedCurrency,
      timezone: 'Asia/Kolkata',
    );

    if (mounted) {
      if (success) {
        await authProvider.init();
        if (mounted) {
          context.go('/dashboard');
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(businessProvider.errorMessage ?? 'Failed to setup business'),
            backgroundColor: AppTheme.error,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final businessProvider = context.watch<BusinessProvider>();

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Setup Business Profile'),
        actions: [
          IconButton(
            onPressed: () => context.read<AuthProvider>().logout(),
            icon: const Icon(Icons.logout),
            tooltip: 'Sign Out',
          ),
        ],
      ),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Container(
            constraints: const BoxConstraints(maxWidth: 580),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(36),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: AppTheme.plumAccent.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: const Icon(Icons.storefront_outlined, color: AppTheme.plumAccent, size: 28),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Create Business',
                                  style: Theme.of(context).textTheme.displayMedium,
                                ),
                                Text(
                                  'Set up your scheduling workspace',
                                  style: Theme.of(context).textTheme.bodyMedium,
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 28),

                      TextFormField(
                        controller: _nameController,
                        decoration: const InputDecoration(
                          labelText: 'Business Name',
                          hintText: 'e.g. Luxe Grooming Studio',
                          prefixIcon: Icon(Icons.storefront_outlined),
                        ),
                        onChanged: (val) {
                          if (_slugController.text.isEmpty || _slugController.text == _nameController.text.toLowerCase()) {
                            _generateSlug(val);
                          }
                        },
                        validator: (val) => val == null || val.trim().isEmpty ? 'Business name is required' : null,
                      ),
                      const SizedBox(height: 18),

                      TextFormField(
                        controller: _slugController,
                        decoration: const InputDecoration(
                          labelText: 'Public URL Slug',
                          hintText: 'e.g. luxe-grooming-studio',
                          prefixIcon: Icon(Icons.link),
                          helperText: 'Customers will book at: /book/{slug}',
                        ),
                        validator: (val) {
                          if (val == null || val.trim().isEmpty) return 'Slug is required';
                          if (!RegExp(r'^[a-z0-9]+(?:-[a-z0-9]+)*$').hasMatch(val.trim())) {
                            return 'Slug can only contain lowercase letters, numbers, and hyphens';
                          }
                          return null;
                        },
                      ),
                      const SizedBox(height: 18),

                      DropdownButtonFormField<String>(
                        initialValue: _selectedType,
                        decoration: const InputDecoration(
                          labelText: 'Business Category',
                          prefixIcon: Icon(Icons.category_outlined),
                        ),
                        items: _businessTypes
                            .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                            .toList(),
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedType = val);
                        },
                      ),
                      const SizedBox(height: 18),

                      TextFormField(
                        controller: _descController,
                        maxLines: 3,
                        decoration: const InputDecoration(
                          labelText: 'Description (Optional)',
                          hintText: 'Brief summary of your services, location, or specialities...',
                          prefixIcon: Icon(Icons.notes),
                        ),
                      ),
                      const SizedBox(height: 18),

                      DropdownButtonFormField<String>(
                        initialValue: _selectedCurrency,
                        decoration: const InputDecoration(
                          labelText: 'Currency',
                          prefixIcon: Icon(Icons.currency_exchange),
                        ),
                        items: const [
                          DropdownMenuItem(value: 'INR', child: Text('INR (₹)')),
                          DropdownMenuItem(value: 'USD', child: Text('USD (\$)')),
                          DropdownMenuItem(value: 'EUR', child: Text('EUR (€)')),
                          DropdownMenuItem(value: 'GBP', child: Text('GBP (£)')),
                        ],
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedCurrency = val);
                        },
                      ),
                      const SizedBox(height: 32),

                      ElevatedButton(
                        onPressed: businessProvider.isLoading ? null : _handleSubmit,
                        child: businessProvider.isLoading
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                              )
                            : const Text('Complete Setup & Open Dashboard'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

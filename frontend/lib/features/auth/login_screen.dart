import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'auth_provider.dart';
import '../../core/theme/app_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  // Sign In
  final _signInTokenController = TextEditingController(text: 'demo-user-1');
  final _signInFormKey = GlobalKey<FormState>();

  // Sign Up / Create Business Account
  final _signUpFormKey = GlobalKey<FormState>();
  final _ownerNameController = TextEditingController();
  final _bizNameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _slugController = TextEditingController();
  String _selectedCategory = 'Salon & Hair';

  final List<String> _categories = [
    'Salon & Hair',
    'Barbershop',
    'Studio & Photography',
    'Clinic & Healthcare',
    'Freelancer / Consultant',
    'Spa & Wellness',
    'Fitness / Personal Trainer',
    'Other Appointment Business',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _signInTokenController.dispose();
    _ownerNameController.dispose();
    _bizNameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _slugController.dispose();
    super.dispose();
  }

  void _generateSlug(String name) {
    final slug = name
        .toLowerCase()
        .replaceAll(RegExp(r'[^a-z0-9\s-]'), '')
        .replaceAll(RegExp(r'\s+'), '-');
    _slugController.text = slug;
  }

  Future<void> _handleSignIn([String? overrideToken]) async {
    final token = overrideToken ?? _signInTokenController.text.trim();
    if (overrideToken == null && !_signInFormKey.currentState!.validate()) return;

    final authProvider = context.read<AuthProvider>();
    final success = await authProvider.loginWithToken(token);

    if (mounted) {
      if (success) {
        if (authProvider.memberships.isEmpty) {
          context.go('/business/setup');
        } else {
          context.go('/dashboard');
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(authProvider.errorMessage ?? 'Authentication failed'),
            backgroundColor: AppTheme.error,
          ),
        );
      }
    }
  }

  Future<void> _handleSignUp() async {
    if (!_signUpFormKey.currentState!.validate()) return;

    final authProvider = context.read<AuthProvider>();

    final success = await authProvider.registerBusiness(
      ownerName: _ownerNameController.text.trim(),
      email: _emailController.text.trim(),
      businessName: _bizNameController.text.trim(),
      businessType: _selectedCategory,
      phone: _phoneController.text.trim().isNotEmpty ? _phoneController.text.trim() : null,
      slug: _slugController.text.trim().isNotEmpty ? _slugController.text.trim() : null,
      currency: 'INR',
    );

    if (mounted) {
      if (success) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Business account created successfully! Welcome to Lumina.')),
        );
        context.go('/dashboard');
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(authProvider.errorMessage ?? 'Registration failed'),
            backgroundColor: AppTheme.error,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = context.watch<AuthProvider>();

    return Scaffold(
      backgroundColor: AppTheme.background,
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 32),
          child: Container(
            constraints: const BoxConstraints(maxWidth: 520),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(36),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Brand Header
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppTheme.plumAccent.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(Icons.calendar_month, color: AppTheme.plumAccent, size: 28),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Lumina',
                                style: Theme.of(context).textTheme.displayMedium,
                              ),
                              Text(
                                'Appointment Booking Platform',
                                style: Theme.of(context).textTheme.bodyMedium,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Tabs
                    Container(
                      decoration: BoxDecoration(
                        color: AppTheme.surfaceContainerLow,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: TabBar(
                        controller: _tabController,
                        indicator: BoxDecoration(
                          color: AppTheme.plumAccent,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        labelColor: Colors.white,
                        unselectedLabelColor: AppTheme.charcoalText,
                        indicatorSize: TabBarIndicatorSize.tab,
                        dividerColor: Colors.transparent,
                        tabs: const [
                          Tab(text: 'Sign In'),
                          Tab(text: 'Create Business Account'),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Form Container
                    if (_tabController.index == 0) ...[
                      // Tab 1: Sign In
                      Form(
                        key: _signInFormKey,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text('Welcome Back', style: Theme.of(context).textTheme.titleLarge),
                            const SizedBox(height: 6),
                            Text('Sign in to manage appointments, staff schedules, and client bookings.', style: Theme.of(context).textTheme.bodyMedium),
                            const SizedBox(height: 20),
                            TextFormField(
                              controller: _signInTokenController,
                              decoration: const InputDecoration(
                                labelText: 'User Token / ID',
                                hintText: 'demo-user-1',
                                prefixIcon: Icon(Icons.key_outlined, size: 20),
                              ),
                              validator: (v) => v == null || v.trim().isEmpty ? 'Enter token' : null,
                            ),
                            const SizedBox(height: 20),
                            ElevatedButton(
                              onPressed: authProvider.isLoading ? null : () => _handleSignIn(),
                              child: authProvider.isLoading
                                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                                  : const Text('Sign In to Dashboard'),
                            ),
                            const SizedBox(height: 12),
                            OutlinedButton.icon(
                              onPressed: authProvider.isLoading ? null : () => _handleSignIn('demo-user-1'),
                              icon: const Icon(Icons.bolt, color: AppTheme.plumAccent, size: 18),
                              label: const Text('One-Click Demo Workspace'),
                            ),
                          ],
                        ),
                      ),
                    ] else ...[
                      // Tab 2: Create Business Account
                      Form(
                        key: _signUpFormKey,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text('Register Your Business', style: Theme.of(context).textTheme.titleLarge),
                            const SizedBox(height: 4),
                            Text('Create your online booking portal for clients, staff & appointments.', style: Theme.of(context).textTheme.bodyMedium),
                            const SizedBox(height: 18),

                            TextFormField(
                              controller: _bizNameController,
                              decoration: const InputDecoration(
                                labelText: 'Business / Studio / Salon Name *',
                                hintText: 'e.g. Velvet Beauty & Hair Lounge',
                                prefixIcon: Icon(Icons.storefront_outlined),
                              ),
                              onChanged: (val) {
                                if (_slugController.text.isEmpty || _slugController.text == _bizNameController.text.toLowerCase()) {
                                  _generateSlug(val);
                                }
                              },
                              validator: (v) => v == null || v.trim().isEmpty ? 'Business name is required' : null,
                            ),
                            const SizedBox(height: 14),

                            DropdownButtonFormField<String>(
                              initialValue: _selectedCategory,
                              decoration: const InputDecoration(
                                labelText: 'Business Category',
                                prefixIcon: Icon(Icons.category_outlined),
                              ),
                              items: _categories.map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                              onChanged: (val) {
                                if (val != null) setState(() => _selectedCategory = val);
                              },
                            ),
                            const SizedBox(height: 14),

                            TextFormField(
                              controller: _ownerNameController,
                              decoration: const InputDecoration(
                                labelText: 'Owner / Manager Name *',
                                hintText: 'e.g. Jessica Sterling',
                                prefixIcon: Icon(Icons.person_outline),
                              ),
                              validator: (v) => v == null || v.trim().isEmpty ? 'Owner name is required' : null,
                            ),
                            const SizedBox(height: 14),

                            TextFormField(
                              controller: _emailController,
                              keyboardType: TextInputType.emailAddress,
                              decoration: const InputDecoration(
                                labelText: 'Business Email *',
                                hintText: 'jessica@velvetlounge.com',
                                prefixIcon: Icon(Icons.email_outlined),
                              ),
                              validator: (v) => v == null || !v.contains('@') ? 'Valid email required' : null,
                            ),
                            const SizedBox(height: 14),

                            TextFormField(
                              controller: _phoneController,
                              keyboardType: TextInputType.phone,
                              decoration: const InputDecoration(
                                labelText: 'Contact Phone Number (Optional)',
                                hintText: '+91 98765 43210',
                                prefixIcon: Icon(Icons.phone_outlined),
                              ),
                            ),
                            const SizedBox(height: 14),

                            TextFormField(
                              controller: _slugController,
                              decoration: const InputDecoration(
                                labelText: 'Custom Booking URL Slug',
                                hintText: 'velvet-lounge',
                                prefixIcon: Icon(Icons.link),
                                helperText: 'Clients will book at: /book/{slug}',
                              ),
                            ),
                            const SizedBox(height: 24),

                            ElevatedButton(
                              onPressed: authProvider.isLoading ? null : _handleSignUp,
                              child: authProvider.isLoading
                                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                                  : const Text('Create Business Workspace & Launch'),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

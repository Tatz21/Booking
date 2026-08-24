import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'auth_provider.dart';
import '../business/business_provider.dart';
import '../../core/theme/app_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  // Sign In fields
  final _signInTokenController = TextEditingController(text: 'demo-user-1');
  final _signInFormKey = GlobalKey<FormState>();

  // Sign Up fields
  final _signUpFormKey = GlobalKey<FormState>();
  final _signUpNameController = TextEditingController();
  final _signUpEmailController = TextEditingController();
  final _signUpPhoneController = TextEditingController();
  final _signUpBusinessNameController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _signInTokenController.dispose();
    _signUpNameController.dispose();
    _signUpEmailController.dispose();
    _signUpPhoneController.dispose();
    _signUpBusinessNameController.dispose();
    super.dispose();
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
    final businessProvider = context.read<BusinessProvider>();

    // Generate user token
    final newUserToken = 'user-${DateTime.now().millisecondsSinceEpoch}';
    final successAuth = await authProvider.loginWithToken(newUserToken);

    if (mounted && successAuth) {
      final bizName = _signUpBusinessNameController.text.trim();
      final slug = bizName.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '-');

      final successBiz = await businessProvider.createBusiness(
        name: bizName,
        slug: slug,
        businessType: 'Barber / Salon',
        currency: 'INR',
        timezone: 'Asia/Kolkata',
      );

      if (mounted) {
        if (successBiz) {
          await authProvider.init();
          if (mounted) context.go('/dashboard');
        } else {
          context.go('/business/setup');
        }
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
          padding: const EdgeInsets.all(24),
          child: Container(
            constraints: const BoxConstraints(maxWidth: 480),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(36),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Header Brand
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

                    // Tab Selector: Sign In vs Sign Up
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
                          Tab(text: 'Create Business'),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Tab Content
                    SizedBox(
                      height: 320,
                      child: TabBarView(
                        controller: _tabController,
                        children: [
                          // Tab 1: Sign In
                          Form(
                            key: _signInFormKey,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Text('Access Your Workspace', style: Theme.of(context).textTheme.titleLarge),
                                const SizedBox(height: 6),
                                Text('Sign in with your account or instant demo profile.', style: Theme.of(context).textTheme.bodyMedium),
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
                                      : const Text('Sign In to Workspace'),
                                ),
                                const SizedBox(height: 12),
                                OutlinedButton.icon(
                                  onPressed: authProvider.isLoading ? null : () => _handleSignIn('demo-user-1'),
                                  icon: const Icon(Icons.bolt, color: AppTheme.plumAccent, size: 18),
                                  label: const Text('One-Click Demo Account'),
                                ),
                              ],
                            ),
                          ),

                          // Tab 2: Create Business (Sign Up)
                          Form(
                            key: _signUpFormKey,
                            child: SingleChildScrollView(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  Text('Register New Business', style: Theme.of(context).textTheme.titleLarge),
                                  const SizedBox(height: 14),
                                  TextFormField(
                                    controller: _signUpBusinessNameController,
                                    decoration: const InputDecoration(
                                      labelText: 'Business Name *',
                                      hintText: 'e.g. Apex Barber Studio',
                                      prefixIcon: Icon(Icons.storefront_outlined),
                                    ),
                                    validator: (v) => v == null || v.trim().isEmpty ? 'Business name required' : null,
                                  ),
                                  const SizedBox(height: 12),
                                  TextFormField(
                                    controller: _signUpEmailController,
                                    decoration: const InputDecoration(
                                      labelText: 'Owner Email *',
                                      hintText: 'owner@example.com',
                                      prefixIcon: Icon(Icons.email_outlined),
                                    ),
                                    validator: (v) => v == null || !v.contains('@') ? 'Valid email required' : null,
                                  ),
                                  const SizedBox(height: 18),
                                  ElevatedButton(
                                    onPressed: authProvider.isLoading ? null : _handleSignUp,
                                    child: const Text('Create Account & Launch'),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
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
}

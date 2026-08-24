import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../theme/app_theme.dart';
import '../../features/business/business_provider.dart';
import '../../features/auth/auth_provider.dart';

class AppShell extends StatefulWidget {
  final Widget child;
  const AppShell({super.key, required this.child});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _calculateSelectedIndex(BuildContext context) {
    final location = GoRouterState.of(context).uri.path;
    if (location.startsWith('/dashboard')) return 0;
    if (location.startsWith('/appointments')) return 1;
    if (location.startsWith('/services')) return 2;
    if (location.startsWith('/staff')) return 3;
    if (location.startsWith('/availability')) return 4;
    if (location.startsWith('/customers')) return 5;
    if (location.startsWith('/analytics')) return 6;
    if (location.startsWith('/notifications')) return 7;
    return 0;
  }

  void _onItemTapped(int index, BuildContext context) {
    switch (index) {
      case 0:
        context.go('/dashboard');
        break;
      case 1:
        context.go('/appointments');
        break;
      case 2:
        context.go('/services');
        break;
      case 3:
        context.go('/staff');
        break;
      case 4:
        context.go('/availability');
        break;
      case 5:
        context.go('/customers');
        break;
      case 6:
        context.go('/analytics');
        break;
      case 7:
        context.go('/notifications');
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    final selectedIndex = _calculateSelectedIndex(context);
    final isDesktop = MediaQuery.of(context).size.width >= 800;
    final business = context.watch<BusinessProvider>().business;
    final slug = business?['slug'] ?? 'lumina-studio';

    if (!isDesktop) {
      // Mobile Layout: Bottom Navigation Bar
      return Scaffold(
        body: widget.child,
        bottomNavigationBar: NavigationBar(
          selectedIndex: selectedIndex > 4 ? 0 : selectedIndex,
          onDestinationSelected: (idx) => _onItemTapped(idx, context),
          indicatorColor: AppTheme.plumAccent.withValues(alpha: 0.15),
          destinations: const [
            NavigationDestination(icon: Icon(Icons.dashboard_outlined), selectedIcon: Icon(Icons.dashboard, color: AppTheme.plumAccent), label: 'Home'),
            NavigationDestination(icon: Icon(Icons.calendar_today_outlined), selectedIcon: Icon(Icons.calendar_today, color: AppTheme.plumAccent), label: 'Bookings'),
            NavigationDestination(icon: Icon(Icons.insights_outlined), selectedIcon: Icon(Icons.insights, color: AppTheme.plumAccent), label: 'Traffic'),
            NavigationDestination(icon: Icon(Icons.spa_outlined), selectedIcon: Icon(Icons.spa, color: AppTheme.plumAccent), label: 'Services'),
            NavigationDestination(icon: Icon(Icons.people_outline), selectedIcon: Icon(Icons.people, color: AppTheme.plumAccent), label: 'Staff'),
          ],
        ),
      );
    }

    // Desktop Layout: Modern Stitch Navigation Sidebar
    return Scaffold(
      body: Row(
        children: [
          // Sidebar
          Container(
            width: 260,
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(right: BorderSide(color: Color(0xFFEBE9E4))),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Brand Header
                Padding(
                  padding: const EdgeInsets.all(24),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppTheme.plumAccent.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: const Icon(Icons.calendar_month, color: AppTheme.plumAccent, size: 22),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              business?['name'] ?? 'Lumina Studio',
                              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: AppTheme.charcoalText),
                              overflow: TextOverflow.ellipsis,
                            ),
                            Text(
                              business?['businessType'] ?? 'Business Workspace',
                              style: const TextStyle(fontSize: 12, color: AppTheme.textMuted),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const Divider(height: 1, color: Color(0xFFEBE9E4)),
                const SizedBox(height: 12),

                // Nav Items
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    children: [
                      _buildNavItem(icon: Icons.dashboard_outlined, activeIcon: Icons.dashboard, label: 'Dashboard', index: 0, isSelected: selectedIndex == 0),
                      _buildNavItem(icon: Icons.event_note_outlined, activeIcon: Icons.event_note, label: 'Appointments', index: 1, isSelected: selectedIndex == 1),
                      _buildNavItem(icon: Icons.insights_outlined, activeIcon: Icons.insights, label: 'Traffic & Peak Times', index: 6, isSelected: selectedIndex == 6),
                      _buildNavItem(icon: Icons.spa_outlined, activeIcon: Icons.spa, label: 'Services Catalog', index: 2, isSelected: selectedIndex == 2),
                      _buildNavItem(icon: Icons.people_outline, activeIcon: Icons.people, label: 'Staff / Providers', index: 3, isSelected: selectedIndex == 3),
                      _buildNavItem(icon: Icons.access_time_outlined, activeIcon: Icons.access_time_filled, label: 'Availability & Hours', index: 4, isSelected: selectedIndex == 4),
                      _buildNavItem(icon: Icons.contacts_outlined, activeIcon: Icons.contacts, label: 'Customers Directory', index: 5, isSelected: selectedIndex == 5),
                      _buildNavItem(icon: Icons.notifications_none_outlined, activeIcon: Icons.notifications, label: 'Notifications', index: 7, isSelected: selectedIndex == 7),
                    ],
                  ),
                ),

                // Public Booking Preview CTA
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppTheme.surfaceContainerLow,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFEBE9E4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const Text('Live Customer View', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: AppTheme.charcoalText)),
                        const SizedBox(height: 4),
                        const Text('Preview public booking page', style: TextStyle(fontSize: 11, color: AppTheme.textMuted)),
                        const SizedBox(height: 10),
                        ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppTheme.plumAccent,
                            padding: const EdgeInsets.symmetric(vertical: 10),
                          ),
                          icon: const Icon(Icons.open_in_new, size: 14),
                          label: const Text('Open Booking Page', style: TextStyle(fontSize: 12)),
                          onPressed: () => context.push('/book/$slug'),
                        ),
                      ],
                    ),
                  ),
                ),

                // Sign Out
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                  child: OutlinedButton.icon(
                    icon: const Icon(Icons.logout, size: 16),
                    label: const Text('Sign Out', style: TextStyle(fontSize: 13)),
                    onPressed: () async {
                      await context.read<AuthProvider>().logout();
                      if (context.mounted) context.go('/login');
                    },
                  ),
                ),
              ],
            ),
          ),

          // Main Screen Content
          Expanded(child: widget.child),
        ],
      ),
    );
  }

  Widget _buildNavItem({
    required IconData icon,
    required IconData activeIcon,
    required String label,
    required int index,
    required bool isSelected,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: ListTile(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        tileColor: isSelected ? AppTheme.plumAccent.withValues(alpha: 0.1) : Colors.transparent,
        leading: Icon(
          isSelected ? activeIcon : icon,
          color: isSelected ? AppTheme.plumAccent : AppTheme.textMuted,
          size: 20,
        ),
        title: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppTheme.plumAccent : AppTheme.charcoalText,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
            fontSize: 14,
          ),
        ),
        onTap: () => _onItemTapped(index, context),
      ),
    );
  }
}

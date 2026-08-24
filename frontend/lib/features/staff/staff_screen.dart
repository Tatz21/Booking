import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'staff_provider.dart';
import '../services/services_provider.dart';
import '../../core/theme/app_theme.dart';

class StaffScreen extends StatefulWidget {
  const StaffScreen({super.key});

  @override
  State<StaffScreen> createState() => _StaffScreenState();
}

class _StaffScreenState extends State<StaffScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<StaffProvider>().fetchStaff();
      context.read<ServicesProvider>().fetchServices();
    });
  }

  void _showAddStaffDialog() {
    final nameController = TextEditingController();
    final emailController = TextEditingController();
    final phoneController = TextEditingController();
    final formKey = GlobalKey<FormState>();
    final selectedServiceIds = <String>{};

    final availableServices = context.read<ServicesProvider>().services;

    showDialog(
      context: context,
      builder: (dialogCtx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          title: const Text('Add Provider / Staff Member'),
          content: Container(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Form(
              key: formKey,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    TextFormField(
                      controller: nameController,
                      decoration: const InputDecoration(
                        labelText: 'Staff Name',
                        hintText: 'e.g. Sarah Jenkins',
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Name required' : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: emailController,
                      decoration: const InputDecoration(
                        labelText: 'Email (Optional)',
                        hintText: 'sarah@example.com',
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: phoneController,
                      decoration: const InputDecoration(
                        labelText: 'Phone (Optional)',
                        hintText: '+91 98765 43210',
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Text('Assign Services:', style: TextStyle(fontWeight: FontWeight.w700, color: AppTheme.charcoalText)),
                    const SizedBox(height: 8),
                    if (availableServices.isEmpty)
                      const Text('No services found. Create services first.', style: TextStyle(color: Colors.grey))
                    else
                      ...availableServices.map((s) {
                        final isChecked = selectedServiceIds.contains(s['id']);
                        return CheckboxListTile(
                          dense: true,
                          title: Text(s['name'] ?? ''),
                          value: isChecked,
                          activeColor: AppTheme.plumAccent,
                          onChanged: (val) {
                            setDialogState(() {
                              if (val == true) {
                                selectedServiceIds.add(s['id']);
                              } else {
                                selectedServiceIds.remove(s['id']);
                              }
                            });
                          },
                        );
                      }),
                  ],
                ),
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogCtx),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (!formKey.currentState!.validate()) return;
                final scaffoldMessenger = ScaffoldMessenger.of(context);
                final success = await context.read<StaffProvider>().createStaff(
                  name: nameController.text.trim(),
                  email: emailController.text.trim().isNotEmpty ? emailController.text.trim() : null,
                  phone: phoneController.text.trim().isNotEmpty ? phoneController.text.trim() : null,
                  serviceIds: selectedServiceIds.isNotEmpty ? selectedServiceIds.toList() : null,
                );

                if (dialogCtx.mounted) {
                  Navigator.pop(dialogCtx);
                  if (!success) {
                    scaffoldMessenger.showSnackBar(
                      const SnackBar(content: Text('Failed to add staff member'), backgroundColor: AppTheme.error),
                    );
                  }
                }
              },
              child: const Text('Save Staff'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final staffProvider = context.watch<StaffProvider>();

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Staff & Providers'),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _showAddStaffDialog,
        backgroundColor: AppTheme.plumAccent,
        icon: const Icon(Icons.person_add, color: Colors.white),
        label: const Text('Add Staff', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
      ),
      body: staffProvider.isLoading
          ? const Center(child: CircularProgressIndicator())
          : staffProvider.staffList.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.badge_outlined, size: 64, color: Colors.grey[300]),
                      const SizedBox(height: 16),
                      Text('No staff members added yet', style: Theme.of(context).textTheme.titleLarge),
                      const SizedBox(height: 8),
                      Text('Add staff members to assign appointment bookings to them.', style: Theme.of(context).textTheme.bodyMedium),
                      const SizedBox(height: 24),
                      ElevatedButton.icon(
                        onPressed: _showAddStaffDialog,
                        icon: const Icon(Icons.person_add),
                        label: const Text('Add First Staff Member'),
                      ),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(24),
                  itemCount: staffProvider.staffList.length,
                  separatorBuilder: (context, index) => const SizedBox(height: 12),
                  itemBuilder: (ctx, idx) {
                    final staff = staffProvider.staffList[idx];
                    final isActive = staff['status'] == 'ACTIVE';
                    final services = (staff['staffServices'] as List?)
                            ?.map((ss) => ss['service']?['name'] ?? '')
                            .where((n) => n.isNotEmpty)
                            .toList() ??
                        [];

                    return Card(
                      child: ListTile(
                        contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                        leading: CircleAvatar(
                          backgroundColor: AppTheme.softBlue,
                          child: Text(
                            (staff['name'] ?? 'S')[0].toUpperCase(),
                            style: const TextStyle(color: AppTheme.softBlueText, fontWeight: FontWeight.bold),
                          ),
                        ),
                        title: Text(
                          staff['name'] ?? '',
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            color: AppTheme.charcoalText,
                            decoration: isActive ? null : TextDecoration.lineThrough,
                          ),
                        ),
                        subtitle: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (staff['email'] != null || staff['phone'] != null)
                              Padding(
                                padding: const EdgeInsets.only(top: 4),
                                child: Text('${staff['email'] ?? ''} ${staff['phone'] != null ? '• ${staff['phone']}' : ''}',
                                    style: const TextStyle(color: AppTheme.textMuted)),
                              ),
                            const SizedBox(height: 6),
                            Text(
                              services.isNotEmpty ? 'Services: ${services.join(', ')}' : 'No services assigned',
                              style: const TextStyle(color: AppTheme.textMuted, fontSize: 13),
                            ),
                          ],
                        ),
                        trailing: isActive
                            ? IconButton(
                                icon: const Icon(Icons.delete_outline, color: AppTheme.error),
                                tooltip: 'Deactivate',
                                onPressed: () async {
                                  await staffProvider.deactivateStaff(staff['id']);
                                },
                              )
                            : Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                decoration: BoxDecoration(
                                  color: AppTheme.surfaceContainer,
                                  borderRadius: BorderRadius.circular(9999),
                                ),
                                child: const Text('Inactive', style: TextStyle(fontSize: 12, color: Colors.grey)),
                              ),
                      ),
                    );
                  },
                ),
    );
  }
}

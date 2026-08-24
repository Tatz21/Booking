import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services_provider.dart';
import '../../core/theme/app_theme.dart';

class ServicesScreen extends StatefulWidget {
  const ServicesScreen({super.key});

  @override
  State<ServicesScreen> createState() => _ServicesScreenState();
}

class _ServicesScreenState extends State<ServicesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<ServicesProvider>().fetchServices();
    });
  }

  void _showAddServiceDialog() {
    final nameController = TextEditingController();
    final descController = TextEditingController();
    final durationController = TextEditingController(text: '30');
    final priceController = TextEditingController(text: '500');
    final formKey = GlobalKey<FormState>();

    showDialog(
      context: context,
      builder: (dialogCtx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text('Add New Service'),
        content: Container(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Form(
            key: formKey,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: nameController,
                  decoration: const InputDecoration(
                    labelText: 'Service Name',
                    hintText: 'e.g. Haircut & Styling',
                  ),
                  validator: (v) => v == null || v.trim().isEmpty ? 'Name required' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: descController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Description (Optional)',
                    hintText: 'Brief description...',
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: durationController,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: 'Duration (min)',
                          hintText: '30',
                        ),
                        validator: (v) {
                          final n = int.tryParse(v ?? '');
                          if (n == null || n < 5) return 'Min 5 min';
                          return null;
                        },
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: TextFormField(
                        controller: priceController,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: 'Price (₹)',
                          hintText: '500',
                        ),
                        validator: (v) {
                          final n = double.tryParse(v ?? '');
                          if (n == null || n < 0) return 'Invalid price';
                          return null;
                        },
                      ),
                    ),
                  ],
                ),
              ],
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
              final duration = int.parse(durationController.text.trim());
              final priceDouble = double.parse(priceController.text.trim());
              final priceMinor = (priceDouble * 100).toInt();

              final scaffoldMessenger = ScaffoldMessenger.of(context);
              final success = await context.read<ServicesProvider>().createService(
                name: nameController.text.trim(),
                description: descController.text.trim().isNotEmpty ? descController.text.trim() : null,
                durationMinutes: duration,
                priceMinor: priceMinor,
              );

              if (dialogCtx.mounted) {
                Navigator.pop(dialogCtx);
                if (!success) {
                  scaffoldMessenger.showSnackBar(
                    const SnackBar(content: Text('Failed to create service'), backgroundColor: AppTheme.error),
                  );
                }
              }
            },
            child: const Text('Save Service'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final servicesProvider = context.watch<ServicesProvider>();

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Services Catalog'),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _showAddServiceDialog,
        backgroundColor: AppTheme.plumAccent,
        icon: const Icon(Icons.add, color: Colors.white),
        label: const Text('Add Service', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
      ),
      body: servicesProvider.isLoading
          ? const Center(child: CircularProgressIndicator())
          : servicesProvider.services.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.spa_outlined, size: 64, color: Colors.grey[300]),
                      const SizedBox(height: 16),
                      Text('No services created yet', style: Theme.of(context).textTheme.titleLarge),
                      const SizedBox(height: 8),
                      Text('Add services to allow customers to book them online.', style: Theme.of(context).textTheme.bodyMedium),
                      const SizedBox(height: 24),
                      ElevatedButton.icon(
                        onPressed: _showAddServiceDialog,
                        icon: const Icon(Icons.add),
                        label: const Text('Create First Service'),
                      ),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(24),
                  itemCount: servicesProvider.services.length,
                  separatorBuilder: (context, index) => const SizedBox(height: 12),
                  itemBuilder: (ctx, idx) {
                    final s = servicesProvider.services[idx];
                    final price = (s['priceMinor'] as num) / 100;
                    final isActive = s['status'] == 'ACTIVE';

                    return Card(
                      child: ListTile(
                        contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                        leading: Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppTheme.plumAccent.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(Icons.spa_outlined, color: AppTheme.plumAccent, size: 24),
                        ),
                        title: Text(
                          s['name'] ?? '',
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            color: AppTheme.charcoalText,
                            decoration: isActive ? null : TextDecoration.lineThrough,
                          ),
                        ),
                        subtitle: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (s['description'] != null)
                              Padding(
                                padding: const EdgeInsets.only(top: 4),
                                child: Text(s['description'], style: const TextStyle(color: AppTheme.textMuted)),
                              ),
                            const SizedBox(height: 6),
                            Text(
                              '⏱️ ${s['durationMinutes']} mins  •  💰 ₹${price.toStringAsFixed(2)}',
                              style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.plumAccent),
                            ),
                          ],
                        ),
                        trailing: isActive
                            ? IconButton(
                                icon: const Icon(Icons.delete_outline, color: AppTheme.error),
                                tooltip: 'Deactivate',
                                onPressed: () async {
                                  await servicesProvider.deactivateService(s['id']);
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

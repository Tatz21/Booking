import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final notifications = [
      {
        'title': 'New Booking Confirmed',
        'desc': 'Julian Hayes booked Executive Haircut & Styling for today at 10:00 AM.',
        'time': '10 mins ago',
        'type': 'BOOKING',
        'icon': Icons.calendar_today,
        'color': AppTheme.softBlue,
        'textColor': AppTheme.softBlueText,
      },
      {
        'title': 'Payment Received (₹500)',
        'desc': 'Razorpay order order_DBJOWzybf0sJbb completed successfully for Julian Hayes.',
        'time': '11 mins ago',
        'type': 'PAYMENT',
        'icon': Icons.payment,
        'color': AppTheme.mutedMint,
        'textColor': AppTheme.mutedMintText,
      },
      {
        'title': 'Confirmation Email Sent',
        'desc': 'Resend transactional email sent to owner@luminalounge.com & julian@example.com.',
        'time': '11 mins ago',
        'type': 'EMAIL',
        'icon': Icons.mark_email_read,
        'color': AppTheme.subtlePeach,
        'textColor': AppTheme.subtlePeachText,
      },
      {
        'title': 'New Booking Confirmed',
        'desc': 'Sophia Sterling booked Beard Sculpting & Hot Towel for today at 12:00 PM.',
        'time': '1 hour ago',
        'type': 'BOOKING',
        'icon': Icons.calendar_today,
        'color': AppTheme.softBlue,
        'textColor': AppTheme.softBlueText,
      },
    ];

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        title: const Text('Notifications & Activity'),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.all(24),
        itemCount: notifications.length,
        separatorBuilder: (context, index) => const SizedBox(height: 12),
        itemBuilder: (ctx, idx) {
          final item = notifications[idx];
          return Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: item['color'] as Color,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Icon(item['icon'] as IconData, color: item['textColor'] as Color, size: 24),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              item['title'] as String,
                              style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, color: AppTheme.charcoalText),
                            ),
                            Text(
                              item['time'] as String,
                              style: const TextStyle(fontSize: 12, color: AppTheme.textMuted),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          item['desc'] as String,
                          style: const TextStyle(color: AppTheme.textMuted, fontSize: 14),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

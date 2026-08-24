import 'package:flutter_test/flutter_test.dart';
import 'package:booking_app/main.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const BookingApp());
    expect(find.byType(BookingApp), findsOneWidget);
  });
}

import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';

class AppointmentsProvider with ChangeNotifier {
  final ApiClient _apiClient = ApiClient();

  bool _isLoading = false;
  String? _errorMessage;
  List<dynamic> _appointments = [];
  Map<String, dynamic>? _meta;

  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  List<dynamic> get appointments => _appointments;
  Map<String, dynamic>? get meta => _meta;

  Future<void> fetchAppointments({String? dateFrom, String? dateTo, String? status}) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final queryParams = <String, dynamic>{'limit': 50};
      if (dateFrom != null) queryParams['dateFrom'] = dateFrom;
      if (dateTo != null) queryParams['dateTo'] = dateTo;
      if (status != null) queryParams['status'] = status;

      final response = await _apiClient.dio.get(
        ApiConstants.appointments,
        queryParameters: queryParams,
      );

      if (response.statusCode == 200 && response.data['success'] == true) {
        _appointments = response.data['data']['items'] ?? [];
        _meta = response.data['data']['meta'];
      }
    } catch (e) {
      _errorMessage = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> updateStatus(String appointmentId, String status) async {
    try {
      final response = await _apiClient.dio.patch(
        '${ApiConstants.appointments}/$appointmentId',
        data: {'status': status},
      );
      if (response.statusCode == 200) {
        await fetchAppointments();
        return true;
      }
    } catch (e) {
      _errorMessage = e.toString();
    }
    return false;
  }

  Future<bool> cancelAppointment(String appointmentId, String reason) async {
    try {
      final response = await _apiClient.dio.post(
        ApiConstants.cancelAppointment(appointmentId),
        data: {'reason': reason},
      );
      if (response.statusCode == 200) {
        await fetchAppointments();
        return true;
      }
    } catch (e) {
      _errorMessage = e.toString();
    }
    return false;
  }
}

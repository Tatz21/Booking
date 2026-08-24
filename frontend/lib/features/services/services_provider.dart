import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';

class ServicesProvider with ChangeNotifier {
  final ApiClient _apiClient = ApiClient();

  bool _isLoading = false;
  String? _errorMessage;
  List<dynamic> _services = [];

  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  List<dynamic> get services => _services;

  Future<void> fetchServices() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.get(ApiConstants.services);
      if (response.statusCode == 200 && response.data['success'] == true) {
        _services = response.data['data'] ?? [];
      }
    } catch (e) {
      _errorMessage = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> createService({
    required String name,
    String? description,
    required int durationMinutes,
    required int priceMinor,
    String currency = 'INR',
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.post(
        ApiConstants.services,
        data: {
          'name': name,
          'description': description,
          'durationMinutes': durationMinutes,
          'priceMinor': priceMinor,
          'currency': currency,
        },
      );

      if (response.statusCode == 201) {
        await fetchServices();
        return true;
      }
    } catch (e) {
      _errorMessage = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
    return false;
  }

  Future<bool> deactivateService(String id) async {
    try {
      final response = await _apiClient.dio.delete('${ApiConstants.services}/$id');
      if (response.statusCode == 200) {
        await fetchServices();
        return true;
      }
    } catch (e) {
      _errorMessage = e.toString();
    }
    return false;
  }
}

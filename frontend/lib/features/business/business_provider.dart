import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';

class BusinessProvider with ChangeNotifier {
  final ApiClient _apiClient = ApiClient();

  bool _isLoading = false;
  String? _errorMessage;
  Map<String, dynamic>? _business;

  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  Map<String, dynamic>? get business => _business;

  Future<void> fetchMyBusiness() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.get(ApiConstants.business);
      if (response.statusCode == 200 && response.data['success'] == true) {
        _business = response.data['data'];
      }
    } catch (e) {
      _errorMessage = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> createBusiness({
    required String name,
    required String slug,
    required String businessType,
    String? description,
    String timezone = 'Asia/Kolkata',
    String currency = 'INR',
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.post(
        ApiConstants.business,
        data: {
          'name': name,
          'slug': slug,
          'businessType': businessType,
          'description': description,
          'timezone': timezone,
          'currency': currency,
        },
      );

      if (response.statusCode == 201 && response.data['success'] == true) {
        _business = response.data['data'];
        _isLoading = false;
        notifyListeners();
        return true;
      }
    } catch (e) {
      _errorMessage = e.toString();
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }
}

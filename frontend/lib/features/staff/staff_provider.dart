import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';

class StaffProvider with ChangeNotifier {
  final ApiClient _apiClient = ApiClient();

  bool _isLoading = false;
  String? _errorMessage;
  List<dynamic> _staffList = [];

  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  List<dynamic> get staffList => _staffList;

  Future<void> fetchStaff() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.get(ApiConstants.staff);
      if (response.statusCode == 200 && response.data['success'] == true) {
        _staffList = response.data['data'] ?? [];
      }
    } catch (e) {
      _errorMessage = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> createStaff({
    required String name,
    String? email,
    String? phone,
    List<String>? serviceIds,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.post(
        ApiConstants.staff,
        data: {
          'name': name,
          'email': email,
          'phone': phone,
          'serviceIds': serviceIds,
        },
      );

      if (response.statusCode == 201) {
        await fetchStaff();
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

  Future<bool> deactivateStaff(String id) async {
    try {
      final response = await _apiClient.dio.delete('${ApiConstants.staff}/$id');
      if (response.statusCode == 200) {
        await fetchStaff();
        return true;
      }
    } catch (e) {
      _errorMessage = e.toString();
    }
    return false;
  }
}

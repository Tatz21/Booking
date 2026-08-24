import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/constants/api_constants.dart';

class AuthProvider with ChangeNotifier {
  final ApiClient _apiClient = ApiClient();

  bool _isLoading = false;
  bool _isAuthenticated = false;
  String? _errorMessage;
  Map<String, dynamic>? _user;
  List<dynamic> _memberships = [];
  String? _activeBusinessId;

  bool get isLoading => _isLoading;
  bool get isAuthenticated => _isAuthenticated;
  String? get errorMessage => _errorMessage;
  Map<String, dynamic>? get user => _user;
  List<dynamic> get memberships => _memberships;
  String? get activeBusinessId => _activeBusinessId;

  Future<void> init() async {
    _isLoading = true;
    notifyListeners();

    await _apiClient.loadSavedToken();
    try {
      final response = await _apiClient.dio.get(ApiConstants.authMe);
      if (response.statusCode == 200 && response.data['success'] == true) {
        _user = response.data['data'];
        _memberships = _user?['memberships'] ?? [];
        _activeBusinessId = _user?['activeBusinessId'] ?? (_memberships.isNotEmpty ? _memberships[0]['businessId'] : null);
        _isAuthenticated = true;
        _apiClient.setAuth(null, businessId: _activeBusinessId);
      }
    } catch (_) {
      _isAuthenticated = false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> loginWithToken(String token) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      _apiClient.setAuth(token);
      final response = await _apiClient.dio.get(ApiConstants.authMe);

      if (response.statusCode == 200 && response.data['success'] == true) {
        _user = response.data['data'];
        _memberships = _user?['memberships'] ?? [];
        _activeBusinessId = _user?['activeBusinessId'] ?? (_memberships.isNotEmpty ? _memberships[0]['businessId'] : null);
        _isAuthenticated = true;
        await _apiClient.saveToken(token, businessId: _activeBusinessId);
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

  Future<bool> registerBusiness({
    required String ownerName,
    required String email,
    required String businessName,
    required String businessType,
    String? phone,
    String? slug,
    String currency = 'INR',
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiClient.dio.post(
        '/auth/register',
        data: {
          'ownerName': ownerName,
          'email': email,
          'businessName': businessName,
          'businessType': businessType,
          'phone': phone,
          'slug': slug,
          'currency': currency,
        },
      );

      if (response.statusCode == 201 && response.data['success'] == true) {
        final token = response.data['data']['token'] as String;
        return await loginWithToken(token);
      }
    } catch (e) {
      _errorMessage = e.toString();
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  void switchBusiness(String businessId) {
    _activeBusinessId = businessId;
    _apiClient.setAuth(null, businessId: businessId);
    notifyListeners();
  }

  Future<void> logout() async {
    await _apiClient.clearAuth();
    _isAuthenticated = false;
    _user = null;
    _memberships = [];
    _activeBusinessId = null;
    notifyListeners();
  }
}

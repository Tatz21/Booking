import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../constants/api_constants.dart';

class ApiClient {
  static final ApiClient _instance = ApiClient._internal();
  factory ApiClient() => _instance;

  late final Dio dio;
  String? _token;
  String? _activeBusinessId;

  ApiClient._internal() {
    dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 15),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          if (_token != null && _token!.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $_token';
          }
          if (_activeBusinessId != null && _activeBusinessId!.isNotEmpty) {
            options.headers['x-business-id'] = _activeBusinessId;
          }
          return handler.next(options);
        },
        onError: (DioException error, handler) {
          // Unify API response error messages
          String userFriendlyMessage = 'An unexpected network error occurred';
          if (error.response?.data != null && error.response?.data is Map) {
            final data = error.response!.data as Map;
            userFriendlyMessage = data['message']?.toString() ?? userFriendlyMessage;
          } else if (error.type == DioExceptionType.connectionTimeout) {
            userFriendlyMessage = 'Connection timed out. Please verify server is running.';
          } else if (error.type == DioExceptionType.connectionError) {
            userFriendlyMessage = 'Cannot connect to backend server at ${ApiConstants.baseUrl}';
          }

          final customError = DioException(
            requestOptions: error.requestOptions,
            response: error.response,
            type: error.type,
            error: userFriendlyMessage,
            message: userFriendlyMessage,
          );
          return handler.next(customError);
        },
      ),
    );
  }

  void setAuth(String? token, {String? businessId}) {
    _token = token;
    _activeBusinessId = businessId;
  }

  Future<void> loadSavedToken() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('auth_token');
    _activeBusinessId = prefs.getString('active_business_id');
  }

  Future<void> saveToken(String token, {String? businessId}) async {
    _token = token;
    _activeBusinessId = businessId;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('auth_token', token);
    if (businessId != null) {
      await prefs.setString('active_business_id', businessId);
    }
  }

  Future<void> clearAuth() async {
    _token = null;
    _activeBusinessId = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    await prefs.remove('active_business_id');
  }
}

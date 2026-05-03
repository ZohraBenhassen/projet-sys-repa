import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models.dart';

class ApiService {
  ApiService({required this.baseUrl});

  final String baseUrl;

  Uri _uri(String path, [Map<String, String>? query]) =>
      Uri.parse('$baseUrl$path').replace(queryParameters: query);

  Future<UserProfile> login({
    required String email,
    required String password,
  }) async {
    final response = await http.post(
      _uri('/api/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'password': password,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception(_errorMessage(response.body, 'Connexion impossible'));
    }

    final decoded = jsonDecode(response.body) as Map<String, dynamic>;
    return UserProfile.fromJson(decoded['user'] as Map<String, dynamic>);
  }

  Future<UserProfile> signup({
    required String name,
    required String email,
    required String password,
    required String location,
    required String bio,
    required List<String> offeredSkills,
    required List<String> wantedSkills,
  }) async {
    final response = await http.post(
      _uri('/api/auth/signup'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'name': name,
        'email': email,
        'password': password,
        'location': location,
        'bio': bio,
        'offeredSkills': offeredSkills,
        'wantedSkills': wantedSkills,
      }),
    );

    if (response.statusCode != 201) {
      throw Exception(_errorMessage(response.body, 'Inscription impossible'));
    }

    final decoded = jsonDecode(response.body) as Map<String, dynamic>;
    return UserProfile.fromJson(decoded['user'] as Map<String, dynamic>);
  }

  Future<DashboardData> fetchDashboard(String userId) async {
    final response = await http.get(_uri('/api/overview', {'userId': userId}));
    if (response.statusCode != 200) {
      throw Exception('Chargement impossible');
    }
    return DashboardData.fromJson(
      jsonDecode(response.body) as Map<String, dynamic>,
    );
  }

  Future<void> requestSkillSwap({
    required String userId,
    required String partnerId,
    required String offerSkill,
    required String wantSkill,
    required String mode,
  }) async {
    final response = await http.post(
      _uri('/api/matches/request'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'userId': userId,
        'partnerId': partnerId,
        'offerSkill': offerSkill,
        'wantSkill': wantSkill,
        'mode': mode,
        'scheduledFor': DateTime.now().add(const Duration(days: 2)).toIso8601String(),
        'durationMinutes': 45,
      }),
    );

    if (response.statusCode != 201) {
      throw Exception(_errorMessage(response.body, 'Demande non envoyee'));
    }
  }

  Future<ThreadDetails> fetchThread({
    required String userId,
    required String threadId,
  }) async {
    final response = await http.get(
      _uri('/api/thread', {'userId': userId, 'threadId': threadId}),
    );
    if (response.statusCode != 200) {
      throw Exception('Conversation indisponible');
    }
    return ThreadDetails.fromJson(jsonDecode(response.body) as Map<String, dynamic>);
  }

  Future<void> sendMessage({
    required String threadId,
    required String senderId,
    required String body,
  }) async {
    final response = await http.post(
      _uri('/api/messages'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'threadId': threadId,
        'senderId': senderId,
        'body': body,
      }),
    );
    if (response.statusCode != 201) {
      throw Exception('Message non envoye');
    }
  }

  Future<void> addReview({
    required String userId,
    required String authorId,
    required int rating,
    required String skill,
    required String comment,
  }) async {
    final response = await http.post(
      _uri('/api/reviews'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'userId': userId,
        'authorId': authorId,
        'rating': rating,
        'skill': skill,
        'comment': comment,
      }),
    );
    if (response.statusCode != 201) {
      throw Exception('Avis non enregistre');
    }
  }

  String _errorMessage(String body, String fallback) {
    try {
      final decoded = jsonDecode(body) as Map<String, dynamic>;
      return decoded['error'] as String? ?? fallback;
    } catch (_) {
      return fallback;
    }
  }
}

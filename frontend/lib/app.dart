import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';

import 'screens/home_screen.dart';
import 'services/api_service.dart';
import 'theme.dart';

class SkillSwapApp extends StatelessWidget {
  const SkillSwapApp({super.key});

  String _baseUrl() {
    const dockerBaseUrl = String.fromEnvironment('API_BASE_URL');
    if (dockerBaseUrl.isNotEmpty) {
      return dockerBaseUrl;
    }

    if (kIsWeb) {
      return 'http://127.0.0.1:8080';
    }

    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return 'http://10.0.2.2:8080';
      case TargetPlatform.windows:
      case TargetPlatform.linux:
      case TargetPlatform.macOS:
        return 'http://127.0.0.1:8080';
      case TargetPlatform.iOS:
        return 'http://127.0.0.1:8080';
      case TargetPlatform.fuchsia:
        return 'http://127.0.0.1:8080';
    }
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SkillSwap',
      debugShowCheckedModeBanner: false,
      theme: buildSkillSwapTheme(),
      home: HomeScreen(
        apiService: ApiService(
          baseUrl: _baseUrl(),
        ),
      ),
    );
  }
}

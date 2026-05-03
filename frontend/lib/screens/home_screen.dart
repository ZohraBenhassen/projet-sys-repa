import 'package:flutter/material.dart';

import '../models.dart';
import '../services/api_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.apiService});

  final ApiService apiService;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  UserProfile? _sessionUser;

  @override
  Widget build(BuildContext context) {
    if (_sessionUser == null) {
      return _AuthScreen(
        apiService: widget.apiService,
        onAuthenticated: (user) {
          setState(() {
            _sessionUser = user;
          });
        },
      );
    }

    return _DashboardScreen(
      apiService: widget.apiService,
      sessionUser: _sessionUser!,
      onLogout: () {
        setState(() {
          _sessionUser = null;
        });
      },
    );
  }
}

class _AuthScreen extends StatefulWidget {
  const _AuthScreen({
    required this.apiService,
    required this.onAuthenticated,
  });

  final ApiService apiService;
  final ValueChanged<UserProfile> onAuthenticated;

  @override
  State<_AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<_AuthScreen> {
  bool _isLogin = true;
  bool _loading = false;

  final _emailController = TextEditingController(text: 'zohra@skillswap.app');
  final _passwordController = TextEditingController(text: 'zohra123');
  final _nameController = TextEditingController();
  final _locationController = TextEditingController(text: 'Tunis');
  final _bioController = TextEditingController();
  final _offeredController = TextEditingController();
  final _wantedController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _nameController.dispose();
    _locationController.dispose();
    _bioController.dispose();
    _offeredController.dispose();
    _wantedController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 560),
            child: ListView(
              padding: const EdgeInsets.all(24),
              children: [
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(8),
                    gradient: const LinearGradient(
                      colors: [Color(0xFF1E6F78), Color(0xFFEF8354)],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'SkillSwap',
                        style: theme.textTheme.displaySmall?.copyWith(color: Colors.white),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Echange tes competences, gagne des credits de temps et trouve des partenaires pres de chez toi.',
                        style: theme.textTheme.bodyLarge?.copyWith(color: Colors.white),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                SegmentedButton<bool>(
                  segments: const [
                    ButtonSegment<bool>(value: true, label: Text('Connexion')),
                    ButtonSegment<bool>(value: false, label: Text('Inscription')),
                  ],
                  selected: {_isLogin},
                  onSelectionChanged: (selection) {
                    setState(() {
                      _isLogin = selection.first;
                    });
                  },
                ),
                const SizedBox(height: 20),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (_isLogin) ...[
                          
                        ],
                        if (!_isLogin) ...[
                          _buildField(_nameController, 'Nom complet'),
                          const SizedBox(height: 12),
                        ],
                        _buildField(_emailController, 'Email'),
                        const SizedBox(height: 12),
                        _buildField(_passwordController, 'Mot de passe', obscure: true),
                        if (!_isLogin) ...[
                          const SizedBox(height: 12),
                          _buildField(_locationController, 'Ville / quartier'),
                          const SizedBox(height: 12),
                          _buildField(_bioController, 'Presentation', maxLines: 3),
                          const SizedBox(height: 12),
                          _buildField(
                            _offeredController,
                            'Competences proposees',
                            helper: 'Separe avec des virgules',
                          ),
                          const SizedBox(height: 12),
                          _buildField(
                            _wantedController,
                            'Competences recherchees',
                            helper: 'Separe avec des virgules',
                          ),
                        ],
                        const SizedBox(height: 18),
                        FilledButton(
                          onPressed: _loading ? null : _submit,
                          child: Text(_loading
                              ? 'Chargement...'
                              : _isLogin
                                  ? 'Entrer dans l app'
                                  : 'Creer mon compte'),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildField(
    TextEditingController controller,
    String label, {
    bool obscure = false,
    String? helper,
    int maxLines = 1,
  }) {
    return TextField(
      controller: controller,
      obscureText: obscure,
      maxLines: maxLines,
      decoration: InputDecoration(
        labelText: label,
        helperText: helper,
        border: const OutlineInputBorder(),
      ),
    );
  }

  Future<void> _submit() async {
    setState(() {
      _loading = true;
    });
    try {
      final user = _isLogin
          ? await widget.apiService.login(
              email: _emailController.text.trim(),
              password: _passwordController.text.trim(),
            )
          : await widget.apiService.signup(
              name: _nameController.text.trim(),
              email: _emailController.text.trim(),
              password: _passwordController.text.trim(),
              location: _locationController.text.trim(),
              bio: _bioController.text.trim(),
              offeredSkills: _splitSkills(_offeredController.text),
              wantedSkills: _splitSkills(_wantedController.text),
            );

      if (!mounted) {
        return;
      }
      widget.onAuthenticated(user);
    } catch (error) {
      if (!mounted) {
        return;
      }
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) {
        setState(() {
          _loading = false;
        });
      }
    }
  }
}

class _DashboardScreen extends StatefulWidget {
  const _DashboardScreen({
    required this.apiService,
    required this.sessionUser,
    required this.onLogout,
  });

  final ApiService apiService;
  final UserProfile sessionUser;
  final VoidCallback onLogout;

  @override
  State<_DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<_DashboardScreen> {
  late Future<DashboardData> _dashboardFuture;
  int _selectedIndex = 0;

  @override
  void initState() {
    super.initState();
    _dashboardFuture = widget.apiService.fetchDashboard(widget.sessionUser.id);
  }

  Future<void> _refresh() async {
    setState(() {
      _dashboardFuture = widget.apiService.fetchDashboard(widget.sessionUser.id);
    });
    await _dashboardFuture;
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<DashboardData>(
      future: _dashboardFuture,
      builder: (context, snapshot) {
        return Scaffold(
          appBar: AppBar(
            title: const Text('SkillSwap'),
            actions: [
              IconButton(
                onPressed: _refresh,
                icon: const Icon(Icons.refresh_rounded),
                tooltip: 'Actualiser',
              ),
              IconButton(
                onPressed: widget.onLogout,
                icon: const Icon(Icons.logout_rounded),
                tooltip: 'Deconnexion',
              ),
            ],
          ),
          body: snapshot.connectionState != ConnectionState.done
              ? const Center(child: CircularProgressIndicator())
              : snapshot.hasError
                  ? _ErrorState(onRetry: _refresh)
                  : RefreshIndicator(
                      onRefresh: _refresh,
                      child: IndexedStack(
                        index: _selectedIndex,
                        children: [
                          _ExplorerTab(
                            data: snapshot.data!,
                            currentUser: widget.sessionUser,
                            onRequestTrade: _handleTradeRequest,
                          ),
                          _SessionsTab(data: snapshot.data!),
                          _MessagesTab(
                            data: snapshot.data!,
                            currentUser: widget.sessionUser,
                            apiService: widget.apiService,
                            onRefresh: _refresh,
                          ),
                          _ProfileTab(
                            data: snapshot.data!,
                            currentUser: widget.sessionUser,
                            apiService: widget.apiService,
                            onReviewAdded: _refresh,
                          ),
                        ],
                      ),
                    ),
          bottomNavigationBar: NavigationBar(
            selectedIndex: _selectedIndex,
            onDestinationSelected: (index) {
              setState(() {
                _selectedIndex = index;
              });
            },
            destinations: const [
              NavigationDestination(
                icon: Icon(Icons.explore_outlined),
                selectedIcon: Icon(Icons.explore),
                label: 'Explorer',
              ),
              NavigationDestination(
                icon: Icon(Icons.schedule_outlined),
                selectedIcon: Icon(Icons.schedule),
                label: 'Sessions',
              ),
              NavigationDestination(
                icon: Icon(Icons.chat_bubble_outline_rounded),
                selectedIcon: Icon(Icons.chat_bubble_rounded),
                label: 'Messages',
              ),
              NavigationDestination(
                icon: Icon(Icons.person_outline_rounded),
                selectedIcon: Icon(Icons.person),
                label: 'Profil',
              ),
            ],
          ),
        );
      },
    );
  }

  Future<void> _handleTradeRequest(MatchProfile match) async {
    String mode = 'Visio';
    final messenger = ScaffoldMessenger.of(context);
    final accepted = await showDialog<bool>(
          context: context,
          builder: (context) {
            return StatefulBuilder(
              builder: (context, setModalState) {
                return AlertDialog(
                  title: Text('Proposer un echange a ${match.name}'),
                  content: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Tu proposes : ${match.wantsFromYou.firstOrNull ?? 'Accompagnement'}'),
                      const SizedBox(height: 8),
                      Text('Tu demandes : ${match.canTeach.firstOrNull ?? 'Coaching'}'),
                      const SizedBox(height: 16),
                      DropdownButtonFormField<String>(
                        value: mode,
                        decoration: const InputDecoration(
                          labelText: 'Mode',
                          border: OutlineInputBorder(),
                        ),
                        items: const [
                          DropdownMenuItem(value: 'Visio', child: Text('Visio')),
                          DropdownMenuItem(value: 'Chat', child: Text('Chat')),
                        ],
                        onChanged: (value) {
                          setModalState(() {
                            mode = value ?? 'Visio';
                          });
                        },
                      ),
                    ],
                  ),
                  actions: [
                    TextButton(
                      onPressed: () => Navigator.of(context).pop(false),
                      child: const Text('Annuler'),
                    ),
                    FilledButton(
                      onPressed: () => Navigator.of(context).pop(true),
                      child: const Text('Envoyer'),
                    ),
                  ],
                );
              },
            );
          },
        ) ??
        false;

    if (!accepted) {
      return;
    }

    try {
      await widget.apiService.requestSkillSwap(
        userId: widget.sessionUser.id,
        partnerId: match.id,
        offerSkill: match.wantsFromYou.firstOrNull ?? 'Accompagnement',
        wantSkill: match.canTeach.firstOrNull ?? 'Coaching',
        mode: mode,
      );
      await _refresh();
      if (!mounted) {
        return;
      }
      messenger.showSnackBar(
        SnackBar(content: Text('Demande envoyee a ${match.name}.')),
      );
    } catch (error) {
      messenger.showSnackBar(
        SnackBar(content: Text(error.toString().replaceFirst('Exception: ', ''))),
      );
    }
  }
}

class _ExplorerTab extends StatelessWidget {
  const _ExplorerTab({
    required this.data,
    required this.currentUser,
    required this.onRequestTrade,
  });

  final DashboardData data;
  final UserProfile currentUser;
  final ValueChanged<MatchProfile> onRequestTrade;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(8),
            gradient: const LinearGradient(
              colors: [Color(0xFF1E6F78), Color(0xFFEF8354)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Echange du temps, pas de l argent',
                style: theme.textTheme.displaySmall?.copyWith(color: Colors.white),
              ),
              const SizedBox(height: 10),
              Text(
                '${currentUser.name} dispose de ${currentUser.timeCredits} credits de temps et ${data.nearbyMatches.length} profils compatibles autour de ${currentUser.location}.',
                style: theme.textTheme.bodyLarge?.copyWith(color: Colors.white),
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  _MetricPill(label: 'heures partagees', value: '${data.stats.hoursShared}'),
                  _MetricPill(label: 'competences a apprendre', value: '${data.stats.skillsLearned}'),
                  _MetricPill(label: 'echanges actifs', value: '${data.stats.activeTrades}'),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        Text('Profils proches de toi', style: theme.textTheme.headlineSmall),
        const SizedBox(height: 10),
        ...data.nearbyMatches.map(
          (match) => Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(match.name, style: theme.textTheme.titleLarge),
                              const SizedBox(height: 4),
                              Text(
                                '${match.location} - ${match.distanceKm} km',
                                style: theme.textTheme.bodyMedium,
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                          decoration: BoxDecoration(
                            color: const Color(0xFFF6BD60),
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: Text(
                            '${match.compatibility}% compatible',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(match.bio),
                    const SizedBox(height: 12),
                    _SkillRow(title: 'Peut t aider sur', skills: match.canTeach),
                    const SizedBox(height: 8),
                    _SkillRow(title: 'Cherche chez toi', skills: match.wantsFromYou),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Text(
                          '${match.rating.toStringAsFixed(1)} / 5  •  ${match.reviewCount} avis',
                          style: theme.textTheme.bodyMedium,
                        ),
                        const Spacer(),
                        FilledButton.icon(
                          onPressed: () => onRequestTrade(match),
                          icon: const Icon(Icons.swap_horiz_rounded),
                          label: const Text('Proposer'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _SessionsTab extends StatelessWidget {
  const _SessionsTab({required this.data});

  final DashboardData data;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      children: [
        Text('Sessions et credits', style: theme.textTheme.headlineSmall),
        const SizedBox(height: 12),
        ...data.sessions.map(
          (session) => Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(session.title, style: theme.textTheme.titleLarge),
                        ),
                        _StatusBadge(label: session.status),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text('Avec ${session.partnerName}'),
                    const SizedBox(height: 6),
                    Text(
                      '${session.mode} - ${_formatDate(session.scheduledFor)} - ${session.durationMinutes} min',
                    ),
                    const SizedBox(height: 10),
                    Text(
                      session.creditsDelta >= 0
                          ? '+${session.creditsDelta} credit(s) gagnes'
                          : '${session.creditsDelta} credit(s) utilises',
                    ),
                    if (session.meetingRoom.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      SelectableText('Salle visio : ${session.meetingRoom}'),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _MessagesTab extends StatelessWidget {
  const _MessagesTab({
    required this.data,
    required this.currentUser,
    required this.apiService,
    required this.onRefresh,
  });

  final DashboardData data;
  final UserProfile currentUser;
  final ApiService apiService;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      children: [
        Text('Messages', style: theme.textTheme.headlineSmall),
        const SizedBox(height: 12),
        ...data.threads.map(
          (thread) => Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Card(
              child: ListTile(
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                leading: CircleAvatar(
                  backgroundColor: const Color(0xFF1E6F78),
                  child: Text(
                    thread.partnerName.characters.first,
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
                  ),
                ),
                title: Text(thread.partnerName),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    '${thread.latestMessage.senderName} : ${thread.latestMessage.body}',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                trailing: thread.unreadCount > 0
                    ? CircleAvatar(
                        radius: 12,
                        backgroundColor: const Color(0xFFEF8354),
                        child: Text(
                          '${thread.unreadCount}',
                          style: const TextStyle(color: Colors.white, fontSize: 12),
                        ),
                      )
                    : const Icon(Icons.chevron_right_rounded),
                onTap: () async {
                  await showModalBottomSheet<void>(
                    context: context,
                    isScrollControlled: true,
                    builder: (context) => _ThreadSheet(
                      apiService: apiService,
                      currentUser: currentUser,
                      thread: thread,
                    ),
                  );
                  await onRefresh();
                },
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _ProfileTab extends StatelessWidget {
  const _ProfileTab({
    required this.data,
    required this.currentUser,
    required this.apiService,
    required this.onReviewAdded,
  });

  final DashboardData data;
  final UserProfile currentUser;
  final ApiService apiService;
  final Future<void> Function() onReviewAdded;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final user = data.currentUser;

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 28,
                      backgroundColor: Color(_hexToColorValue(user.avatarColor)),
                      child: Text(
                        user.name.characters.first,
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w700,
                          fontSize: 22,
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(user.name, style: theme.textTheme.titleLarge),
                          const SizedBox(height: 4),
                          Text(user.location),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Text(user.bio),
                const SizedBox(height: 14),
                _SkillRow(title: 'Je propose', skills: user.offeredSkills),
                const SizedBox(height: 8),
                _SkillRow(title: 'Je recherche', skills: user.wantedSkills),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Text('${user.rating.toStringAsFixed(1)} / 5'),
                    const SizedBox(width: 12),
                    Text('${user.reviewCount} avis'),
                    const Spacer(),
                    Text('${user.timeCredits} credits', style: theme.textTheme.titleLarge),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 18),
        Row(
          children: [
            Expanded(
              child: Text('Avis recus', style: theme.textTheme.headlineSmall),
            ),
            OutlinedButton.icon(
              onPressed: () async {
                await showDialog<void>(
                  context: context,
                  builder: (context) => _ReviewDialog(
                    apiService: apiService,
                    currentUser: currentUser,
                    targetUserId: currentUser.id,
                  ),
                );
                await onReviewAdded();
              },
              icon: const Icon(Icons.rate_review_outlined),
              label: const Text('Ajouter'),
            ),
          ],
        ),
        const SizedBox(height: 12),
        ...data.reviews.map(
          (review) => Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(review.author, style: theme.textTheme.titleLarge),
                        ),
                        Text('${review.rating}/5'),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text('${review.skill} - ${_formatDate(review.createdAt)}'),
                    const SizedBox(height: 8),
                    Text(review.comment),
                  ],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _ThreadSheet extends StatefulWidget {
  const _ThreadSheet({
    required this.apiService,
    required this.currentUser,
    required this.thread,
  });

  final ApiService apiService;
  final UserProfile currentUser;
  final ThreadPreview thread;

  @override
  State<_ThreadSheet> createState() => _ThreadSheetState();
}

class _ThreadSheetState extends State<_ThreadSheet> {
  late Future<ThreadDetails> _threadFuture;
  final _messageController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _threadFuture = widget.apiService.fetchThread(
      userId: widget.currentUser.id,
      threadId: widget.thread.id,
    );
  }

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final height = MediaQuery.of(context).size.height * 0.8;

    return SizedBox(
      height: height,
      child: Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 20,
          bottom: MediaQuery.of(context).viewInsets.bottom + 20,
        ),
        child: FutureBuilder<ThreadDetails>(
          future: _threadFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const Center(child: CircularProgressIndicator());
            }
            if (snapshot.hasError) {
              return const Center(child: Text('Conversation indisponible.'));
            }
            final thread = snapshot.data!;
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(thread.partnerName, style: Theme.of(context).textTheme.headlineSmall),
                const SizedBox(height: 12),
                Expanded(
                  child: ListView.separated(
                    itemCount: thread.messages.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (context, index) {
                      final message = thread.messages[index];
                      final isMe = message.isMe || message.senderId == widget.currentUser.id;
                      return Align(
                        alignment: isMe ? Alignment.centerRight : Alignment.centerLeft,
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 320),
                          child: Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: isMe
                                  ? const Color(0xFF1E6F78)
                                  : const Color(0xFFE8EEF0),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  message.senderName,
                                  style: TextStyle(
                                    fontWeight: FontWeight.w700,
                                    color: isMe ? Colors.white : const Color(0xFF1F2933),
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  message.body,
                                  style: TextStyle(
                                    color: isMe ? Colors.white : const Color(0xFF1F2933),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _messageController,
                        decoration: const InputDecoration(
                          hintText: 'Ecrire un message',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    FilledButton(
                      onPressed: () async {
                        final text = _messageController.text.trim();
                        if (text.isEmpty) {
                          return;
                        }
                        await widget.apiService.sendMessage(
                          threadId: widget.thread.id,
                          senderId: widget.currentUser.id,
                          body: text,
                        );
                        _messageController.clear();
                        setState(() {
                          _threadFuture = widget.apiService.fetchThread(
                            userId: widget.currentUser.id,
                            threadId: widget.thread.id,
                          );
                        });
                      },
                      child: const Icon(Icons.send_rounded),
                    ),
                  ],
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _ReviewDialog extends StatefulWidget {
  const _ReviewDialog({
    required this.apiService,
    required this.currentUser,
    required this.targetUserId,
  });

  final ApiService apiService;
  final UserProfile currentUser;
  final String targetUserId;

  @override
  State<_ReviewDialog> createState() => _ReviewDialogState();
}

class _ReviewDialogState extends State<_ReviewDialog> {
  final _skillController = TextEditingController();
  final _commentController = TextEditingController();
  int _rating = 5;

  @override
  void dispose() {
    _skillController.dispose();
    _commentController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Ajouter un avis'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          DropdownButtonFormField<int>(
            value: _rating,
            decoration: const InputDecoration(
              labelText: 'Note',
              border: OutlineInputBorder(),
            ),
            items: [1, 2, 3, 4, 5]
                .map((value) => DropdownMenuItem<int>(
                      value: value,
                      child: Text('$value / 5'),
                    ))
                .toList(),
            onChanged: (value) {
              setState(() {
                _rating = value ?? 5;
              });
            },
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _skillController,
            decoration: const InputDecoration(
              labelText: 'Competence evaluee',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _commentController,
            maxLines: 3,
            decoration: const InputDecoration(
              labelText: 'Commentaire',
              border: OutlineInputBorder(),
            ),
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Annuler'),
        ),
        FilledButton(
          onPressed: () async {
            await widget.apiService.addReview(
              userId: widget.targetUserId,
              authorId: widget.currentUser.id,
              rating: _rating,
              skill: _skillController.text.trim(),
              comment: _commentController.text.trim(),
            );
            if (!mounted) {
              return;
            }
            Navigator.of(context).pop();
          },
          child: const Text('Enregistrer'),
        ),
      ],
    );
  }
}

class _SkillRow extends StatelessWidget {
  const _SkillRow({
    required this.title,
    required this.skills,
  });

  final String title;
  final List<String> skills;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: Theme.of(context).textTheme.bodyMedium),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: (skills.isEmpty ? ['A completer'] : skills)
              .map((skill) => Chip(label: Text(skill)))
              .toList(),
        ),
      ],
    );
  }
}

class _MetricPill extends StatelessWidget {
  const _MetricPill({
    required this.label,
    required this.value,
  });

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.16),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: Colors.white.withOpacity(0.22)),
      ),
      child: Text(
        '$value $label',
        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
      ),
    );
  }
}

class _StatusBadge extends StatelessWidget {
  const _StatusBadge({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final color = switch (label) {
      'A venir' => const Color(0xFF1E6F78),
      'Terminee' => const Color(0xFF3D405B),
      _ => const Color(0xFFEF8354),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: color.withOpacity(0.12),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: TextStyle(color: color, fontWeight: FontWeight.w700),
      ),
    );
  }
}

class _ErrorState extends StatelessWidget {
  const _ErrorState({required this.onRetry});

  final Future<void> Function() onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.cloud_off_rounded, size: 52),
            const SizedBox(height: 12),
            const Text(
              'Impossible de joindre le backend SkillSwap.',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 12),
            FilledButton(
              onPressed: () {
                onRetry();
              },
              child: const Text('Reessayer'),
            ),
          ],
        ),
      ),
    );
  }
}

String _formatDate(DateTime value) {
  final hour = value.hour.toString().padLeft(2, '0');
  final minute = value.minute.toString().padLeft(2, '0');
  return '${value.day}/${value.month}/${value.year} a $hour:$minute';
}

int _hexToColorValue(String hex) {
  final normalized = hex.replaceFirst('#', '');
  return int.parse('FF$normalized', radix: 16);
}

List<String> _splitSkills(String input) {
  return input
      .split(',')
      .map((part) => part.trim())
      .where((part) => part.isNotEmpty)
      .toList();
}

extension ListFirstOrNullExtension<T> on List<T> {
  T? get firstOrNull => isEmpty ? null : first;
}

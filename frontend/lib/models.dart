class DashboardData {
  DashboardData({
    required this.currentUser,
    required this.nearbyMatches,
    required this.reviews,
    required this.sessions,
    required this.threads,
    required this.stats,
  });

  final UserProfile currentUser;
  final List<MatchProfile> nearbyMatches;
  final List<ReviewItem> reviews;
  final List<SessionItem> sessions;
  final List<ThreadPreview> threads;
  final UserStats stats;

  factory DashboardData.fromJson(Map<String, dynamic> json) {
    return DashboardData(
      currentUser: UserProfile.fromJson(json['currentUser'] as Map<String, dynamic>),
      nearbyMatches: (json['nearbyMatches'] as List<dynamic>)
          .map((item) => MatchProfile.fromJson(item as Map<String, dynamic>))
          .toList(),
      reviews: (json['reviews'] as List<dynamic>)
          .map((item) => ReviewItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      sessions: (json['sessions'] as List<dynamic>)
          .map((item) => SessionItem.fromJson(item as Map<String, dynamic>))
          .toList(),
      threads: (json['threads'] as List<dynamic>)
          .map((item) => ThreadPreview.fromJson(item as Map<String, dynamic>))
          .toList(),
      stats: UserStats.fromJson(json['stats'] as Map<String, dynamic>),
    );
  }
}

class UserProfile {
  UserProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.location,
    required this.bio,
    required this.avatarColor,
    required this.offeredSkills,
    required this.wantedSkills,
    required this.timeCredits,
    required this.rating,
    required this.reviewCount,
  });

  final String id;
  final String name;
  final String email;
  final String location;
  final String bio;
  final String avatarColor;
  final List<String> offeredSkills;
  final List<String> wantedSkills;
  final int timeCredits;
  final double rating;
  final int reviewCount;

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String? ?? '',
      location: json['location'] as String,
      bio: json['bio'] as String,
      avatarColor: json['avatarColor'] as String,
      offeredSkills: (json['offeredSkills'] as List<dynamic>).cast<String>(),
      wantedSkills: (json['wantedSkills'] as List<dynamic>).cast<String>(),
      timeCredits: json['timeCredits'] as int,
      rating: (json['rating'] as num).toDouble(),
      reviewCount: json['reviewCount'] as int,
    );
  }
}

class MatchProfile {
  MatchProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.location,
    required this.distanceKm,
    required this.compatibility,
    required this.canTeach,
    required this.wantsFromYou,
    required this.rating,
    required this.reviewCount,
    required this.bio,
    required this.timeCredits,
  });

  final String id;
  final String name;
  final String email;
  final String location;
  final int distanceKm;
  final int compatibility;
  final List<String> canTeach;
  final List<String> wantsFromYou;
  final double rating;
  final int reviewCount;
  final String bio;
  final int timeCredits;

  factory MatchProfile.fromJson(Map<String, dynamic> json) {
    return MatchProfile(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String? ?? '',
      location: json['location'] as String,
      distanceKm: json['distanceKm'] as int,
      compatibility: json['compatibility'] as int,
      canTeach: (json['canTeach'] as List<dynamic>).cast<String>(),
      wantsFromYou: (json['wantsFromYou'] as List<dynamic>).cast<String>(),
      rating: (json['rating'] as num).toDouble(),
      reviewCount: json['reviewCount'] as int,
      bio: json['bio'] as String,
      timeCredits: json['timeCredits'] as int? ?? 0,
    );
  }
}

class ReviewItem {
  ReviewItem({
    required this.id,
    required this.author,
    required this.authorId,
    required this.rating,
    required this.comment,
    required this.skill,
    required this.createdAt,
  });

  final String id;
  final String author;
  final String authorId;
  final int rating;
  final String comment;
  final String skill;
  final DateTime createdAt;

  factory ReviewItem.fromJson(Map<String, dynamic> json) {
    return ReviewItem(
      id: json['id'] as String,
      author: json['author'] as String,
      authorId: json['authorId'] as String,
      rating: json['rating'] as int,
      comment: json['comment'] as String,
      skill: json['skill'] as String,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}

class SessionItem {
  SessionItem({
    required this.id,
    required this.title,
    required this.partnerId,
    required this.partnerName,
    required this.mode,
    required this.status,
    required this.scheduledFor,
    required this.durationMinutes,
    required this.creditsDelta,
    required this.meetingRoom,
    required this.offerSkill,
    required this.wantSkill,
  });

  final String id;
  final String title;
  final String partnerId;
  final String partnerName;
  final String mode;
  final String status;
  final DateTime scheduledFor;
  final int durationMinutes;
  final int creditsDelta;
  final String meetingRoom;
  final String offerSkill;
  final String wantSkill;

  factory SessionItem.fromJson(Map<String, dynamic> json) {
    return SessionItem(
      id: json['id'] as String,
      title: json['title'] as String,
      partnerId: json['partnerId'] as String,
      partnerName: json['partnerName'] as String,
      mode: json['mode'] as String,
      status: json['status'] as String,
      scheduledFor: DateTime.parse(json['scheduledFor'] as String),
      durationMinutes: json['durationMinutes'] as int,
      creditsDelta: json['creditsDelta'] as int,
      meetingRoom: json['meetingRoom'] as String? ?? '',
      offerSkill: json['offerSkill'] as String? ?? '',
      wantSkill: json['wantSkill'] as String? ?? '',
    );
  }
}

class ThreadPreview {
  ThreadPreview({
    required this.id,
    required this.partnerId,
    required this.partnerName,
    required this.latestMessage,
    required this.unreadCount,
  });

  final String id;
  final String partnerId;
  final String partnerName;
  final MessageItem latestMessage;
  final int unreadCount;

  factory ThreadPreview.fromJson(Map<String, dynamic> json) {
    return ThreadPreview(
      id: json['id'] as String,
      partnerId: json['partnerId'] as String,
      partnerName: json['partnerName'] as String,
      latestMessage: MessageItem.fromJson(json['latestMessage'] as Map<String, dynamic>),
      unreadCount: json['unreadCount'] as int,
    );
  }
}

class MessageItem {
  MessageItem({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.body,
    required this.sentAt,
    this.isMe = false,
  });

  final String id;
  final String senderId;
  final String senderName;
  final String body;
  final DateTime sentAt;
  final bool isMe;

  factory MessageItem.fromJson(Map<String, dynamic> json) {
    return MessageItem(
      id: json['id'] as String,
      senderId: json['senderId'] as String,
      senderName: json['senderName'] as String? ?? json['sender'] as String? ?? '',
      body: json['body'] as String,
      sentAt: DateTime.parse(json['sentAt'] as String),
      isMe: json['isMe'] as bool? ?? false,
    );
  }
}

class ThreadDetails {
  ThreadDetails({
    required this.id,
    required this.partnerId,
    required this.partnerName,
    required this.messages,
  });

  final String id;
  final String partnerId;
  final String partnerName;
  final List<MessageItem> messages;

  factory ThreadDetails.fromJson(Map<String, dynamic> json) {
    return ThreadDetails(
      id: json['id'] as String,
      partnerId: json['partnerId'] as String,
      partnerName: json['partnerName'] as String,
      messages: (json['messages'] as List<dynamic>)
          .map((item) => MessageItem.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }
}

class UserStats {
  UserStats({
    required this.hoursShared,
    required this.skillsLearned,
    required this.activeTrades,
  });

  final int hoursShared;
  final int skillsLearned;
  final int activeTrades;

  factory UserStats.fromJson(Map<String, dynamic> json) {
    return UserStats(
      hoursShared: json['hoursShared'] as int,
      skillsLearned: json['skillsLearned'] as int,
      activeTrades: json['activeTrades'] as int,
    );
  }
}

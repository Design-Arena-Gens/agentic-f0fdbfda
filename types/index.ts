export interface VideoMetadata {
  id: string;
  filename: string;
  title: string;
  description: string;
  tags: string[];
  uploadStatus: 'pending' | 'processing' | 'uploaded' | 'failed';
  scheduledTime?: Date;
  youtubeId?: string;
  uploadedAt?: Date;
  error?: string;
  thumbnailPath?: string;
  views?: number;
  likes?: number;
  createdAt: Date;
}

export interface UploadConfig {
  autoGenerateMetadata: boolean;
  useOptimalScheduling: boolean;
  notificationChannels: ('email' | 'discord' | 'telegram')[];
  maxDailyUploads: number;
  retryAttempts: number;
}

export interface NotificationPayload {
  videoId: string;
  title: string;
  status: 'success' | 'failed';
  youtubeUrl?: string;
  error?: string;
  stats?: {
    views: number;
    likes: number;
  };
}

export interface YouTubeCredentials {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  refreshToken?: string;
}

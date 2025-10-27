import { NextRequest, NextResponse } from 'next/server';
import { Database } from '@/lib/database';
import { YouTubeService } from '@/lib/youtube';
import { NotificationService } from '@/lib/notification';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const { videoId } = await request.json();

    const db = new Database();
    const videos = await db.getVideos();
    const video = videos.find((v) => v.id === videoId);

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    await db.updateVideo(videoId, { uploadStatus: 'processing' });

    const youtube = new YouTubeService();
    const notifications = new NotificationService();
    const filepath = join(process.cwd(), 'public', 'uploads', video.filename);

    try {
      const youtubeId = await youtube.uploadVideo(
        filepath,
        video.title,
        video.description,
        video.tags
      );

      await db.updateVideo(videoId, {
        uploadStatus: 'uploaded',
        youtubeId,
        uploadedAt: new Date(),
      });

      await notifications.sendNotification(
        {
          videoId: video.id,
          title: video.title,
          status: 'success',
          youtubeUrl: `https://youtube.com/shorts/${youtubeId}`,
        },
        ['email', 'discord', 'telegram']
      );

      return NextResponse.json({ success: true, youtubeId });
    } catch (error: any) {
      await db.updateVideo(videoId, {
        uploadStatus: 'failed',
        error: error.message,
      });

      await notifications.sendNotification(
        {
          videoId: video.id,
          title: video.title,
          status: 'failed',
          error: error.message,
        },
        ['email', 'discord', 'telegram']
      );

      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

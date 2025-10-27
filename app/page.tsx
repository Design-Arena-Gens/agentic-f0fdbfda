'use client';

import { useState, useEffect } from 'react';
import { VideoMetadata } from '@/types';

export default function Home() {
  const [videos, setVideos] = useState<VideoMetadata[]>([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [generating, setGenerating] = useState(false);
  const [stats, setStats] = useState({ pending: 0, uploaded: 0, failed: 0 });

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    const res = await fetch('/api/videos');
    const data = await res.json();
    setVideos(data);

    const pending = data.filter((v: VideoMetadata) => v.uploadStatus === 'pending').length;
    const uploaded = data.filter((v: VideoMetadata) => v.uploadStatus === 'uploaded').length;
    const failed = data.filter((v: VideoMetadata) => v.uploadStatus === 'failed').length;
    setStats({ pending, uploaded, failed });
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        setFile(null);
        await loadVideos();
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const generateMetadata = async (videoId: string) => {
    setGenerating(true);
    try {
      await fetch('/api/generate-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId }),
      });
      await loadVideos();
    } finally {
      setGenerating(false);
    }
  };

  const triggerUpload = async (videoId: string) => {
    await fetch('/api/trigger-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId }),
    });
    await loadVideos();
  };

  const deleteVideo = async (videoId: string) => {
    if (!confirm('Delete this video?')) return;
    await fetch(`/api/videos/${videoId}`, { method: 'DELETE' });
    await loadVideos();
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '10px' }}>
            🎬 YouTube Shorts Automation Agent
          </h1>
          <p style={{ color: '#aaa' }}>
            Automated video uploads with AI-generated metadata, scheduling, and notifications
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
          <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3ea6ff' }}>{stats.pending}</div>
            <div style={{ color: '#aaa', fontSize: '14px' }}>Pending</div>
          </div>
          <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0f0' }}>{stats.uploaded}</div>
            <div style={{ color: '#aaa', fontSize: '14px' }}>Uploaded</div>
          </div>
          <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f00' }}>{stats.failed}</div>
            <div style={{ color: '#aaa', fontSize: '14px' }}>Failed</div>
          </div>
        </div>

        <div style={{ background: '#1a1a1a', padding: '30px', borderRadius: '8px', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Upload New Video</h2>
          <form onSubmit={handleFileUpload}>
            <input
              type="file"
              accept="video/mp4,video/quicktime"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={{
                width: '100%',
                padding: '12px',
                background: '#2a2a2a',
                border: '1px solid #3a3a3a',
                borderRadius: '4px',
                color: '#fff',
                marginBottom: '15px',
              }}
            />
            <button
              type="submit"
              disabled={!file || uploading}
              style={{
                background: '#3ea6ff',
                color: '#fff',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                opacity: !file || uploading ? 0.5 : 1,
              }}
            >
              {uploading ? 'Uploading...' : 'Upload Video'}
            </button>
          </form>
        </div>

        <div style={{ background: '#1a1a1a', padding: '30px', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Video Queue</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {videos.length === 0 ? (
              <p style={{ color: '#aaa' }}>No videos in queue</p>
            ) : (
              videos.map((video) => (
                <div
                  key={video.id}
                  style={{
                    background: '#2a2a2a',
                    padding: '20px',
                    borderRadius: '6px',
                    border: '1px solid #3a3a3a',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>
                        {video.title || video.filename}
                      </h3>
                      <p style={{ color: '#aaa', fontSize: '13px', marginBottom: '10px' }}>
                        {video.description?.substring(0, 100)}...
                      </p>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        {video.tags?.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            style={{
                              background: '#3a3a3a',
                              padding: '4px 8px',
                              borderRadius: '3px',
                              fontSize: '12px',
                              color: '#aaa',
                            }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div style={{ fontSize: '12px', color: '#aaa' }}>
                        Status:{' '}
                        <span
                          style={{
                            color:
                              video.uploadStatus === 'uploaded'
                                ? '#0f0'
                                : video.uploadStatus === 'failed'
                                ? '#f00'
                                : video.uploadStatus === 'processing'
                                ? '#ff0'
                                : '#3ea6ff',
                          }}
                        >
                          {video.uploadStatus}
                        </span>
                      </div>
                      {video.youtubeId && (
                        <a
                          href={`https://youtube.com/shorts/${video.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#3ea6ff', fontSize: '12px' }}
                        >
                          View on YouTube →
                        </a>
                      )}
                      {video.error && (
                        <div style={{ color: '#f00', fontSize: '12px', marginTop: '5px' }}>
                          Error: {video.error}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {!video.title && (
                        <button
                          onClick={() => generateMetadata(video.id)}
                          disabled={generating}
                          style={{
                            background: '#2a2a2a',
                            color: '#3ea6ff',
                            padding: '8px 12px',
                            border: '1px solid #3ea6ff',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          Generate AI Metadata
                        </button>
                      )}
                      {video.uploadStatus === 'pending' && video.title && (
                        <button
                          onClick={() => triggerUpload(video.id)}
                          style={{
                            background: '#0f0',
                            color: '#000',
                            padding: '8px 12px',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600',
                          }}
                        >
                          Upload Now
                        </button>
                      )}
                      <button
                        onClick={() => deleteVideo(video.id)}
                        style={{
                          background: '#f00',
                          color: '#fff',
                          padding: '8px 12px',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

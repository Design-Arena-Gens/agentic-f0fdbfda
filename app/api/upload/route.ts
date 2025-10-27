import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Database } from '@/lib/database';
import { VideoMetadata } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const filename = `${Date.now()}-${file.name}`;
    const filepath = join(process.cwd(), 'public', 'uploads', filename);
    await writeFile(filepath, buffer);

    const db = new Database();
    const video: VideoMetadata = {
      id: uuidv4(),
      filename,
      title: '',
      description: '',
      tags: [],
      uploadStatus: 'pending',
      createdAt: new Date(),
    };

    await db.addVideo(video);

    return NextResponse.json({ success: true, video });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

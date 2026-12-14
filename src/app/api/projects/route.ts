
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

// ==========================================
// GET: Fetch all projects
// ==========================================
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio');

    const projects = await db
      .collection('projects')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(projects, { status: 200 });

  } catch (error) {
    console.error('MONGODB_GET_ERROR:', error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : String(error),
      },
      { status: 500 }
    );
  }
}

// ==========================================
// POST: Add or update a project
// ==========================================
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password, project } = body;

    // Admin authentication
    if (
      !process.env.ADMIN_PASSWORD ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      );
    }

    // Validate project
    if (
      !project ||
      typeof project !== 'object' ||
      Array.isArray(project) ||
      !project.id
    ) {
      return NextResponse.json(
        { error: 'Invalid project data. Project ID is required.' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');

    const result = await db.collection('projects').updateOne(
      { id: project.id },
      {
        $set: {
          ...project,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Project saved successfully',
        inserted: result.upsertedCount > 0,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('MONGODB_POST_ERROR:', error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : String(error),
      },
      { status: 500 }
    );
  }
}

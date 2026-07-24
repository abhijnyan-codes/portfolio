import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

// Bypass Next.js caching to ensure the frontend always shows the latest database entries
export const dynamic = 'force-dynamic';

// =======================================================================
// GET: Fetch all projects to display on the frontend portfolio
// =======================================================================
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio'); 
    
    // Fetch all documents from the 'projects' collection, newest first
    const projects = await db.collection('projects')
                             .find({})
                             .sort({ createdAt: -1 })
                             .toArray();

    if (!projects || projects.length === 0) {
      return NextResponse.json([]);
    }

    return NextResponse.json(projects);
  } catch (error) {
    console.error("Critical MongoDB fetch error:", error);
    // FORCE Next.js to return a valid JSON array even if MongoDB crashes
    return NextResponse.json([]); 
  }
}

// =======================================================================
// POST: Save or update a project from the Command Center
// =======================================================================
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password, project } = body;

    // 1. Security Check: Block unauthorized users from altering your database
    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    // 2. Upsert Logic: Search by the unique project ID
    const query = { id: project.id }; 
    
    const update = {
      // $set updates these fields every time you save (great for edits)
      $set: {
        ...project, 
        updatedAt: new Date(), 
      },
      // $setOnInsert ONLY runs if this is a brand-new project
      $setOnInsert: {
        createdAt: new Date(), 
      }
    };

    // 3. upsert: true edits the project if found, or creates a new one if missing
    await db.collection('projects').updateOne(query, update, { upsert: true });
    
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("MongoDB POST Error:", error);
    return NextResponse.json({ error: "Failed to save project" }, { status: 500 });
  }
}
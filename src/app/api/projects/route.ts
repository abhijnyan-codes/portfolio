import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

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

// I added a POST route as well so your Command Center can actually save new data!
export async function POST(request: Request) {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio');
    
    const body = await request.json();
    
    const newProject = {
      ...body,
      createdAt: new Date(),
    };

    const result = await db.collection('projects').insertOne(newProject);
    
    return NextResponse.json({ success: true, id: result.insertedId }, { status: 201 });
  } catch (error) {
    console.error("MongoDB POST Error:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
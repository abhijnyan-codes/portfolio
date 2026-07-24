import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio'); 
    
    // Fetch the single master document
    const skillsDoc = await db.collection('skills').findOne({ _id: 'master_skills_data' });

    if (!skillsDoc || !skillsDoc.skills) {
      // Your default placeholder if the database is empty!
      return NextResponse.json({ frontend: [], backend: [], tools: [] });
    }

    return NextResponse.json(skillsDoc.skills);
  } catch (error) {
    console.error("MongoDB skills fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch skills" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { password, skills } = await request.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('portfolio');

    // Overwrite the existing skills object in the database
    await db.collection('skills').updateOne(
      { _id: 'master_skills_data' },
      { 
        $set: { 
          skills: skills, 
          updatedAt: new Date() 
        } 
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MongoDB skills deploy error:", error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
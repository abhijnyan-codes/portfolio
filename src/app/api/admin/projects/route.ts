import { NextResponse } from 'next/server';
// Note: Adjust this import path if your clientPromise is located elsewhere!
import clientPromise from '@/lib/mongodb'; 

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password, project } = body;

    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db(); // Connects to the default DB defined in your URI
    
    // Make sure this collection name matches whatever you used for skills/stats!
    const collection = db.collection<any>('portfolio_data'); 

    // 1. Fetch all existing projects from the master document
    const doc = await collection.findOne({ _id: 'master_projects_data' as any });
    let projects = doc?.projects || [];

    // 2. Find if this project already exists
    const existingIndex = projects.findIndex((item: any) => item.id === project.id);

    if (existingIndex !== -1) {
      // 3. OVERWRITE EXISTING PROJECT
      projects[existingIndex] = project;
    } else {
      // 4. ADD NEW PROJECT
      // Using unshift to replicate Redis lPush (adds to the beginning of the array)
      projects.unshift(project);
    }

    // 5. Update or insert the master document
    await collection.updateOne(
      { _id: 'master_projects_data' as any },
      { $set: { projects: projects } },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MongoDB projects route error:", error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
import React from 'react';
import { MongoClient, ObjectId } from 'mongodb';
import prisma from '@/prisma/client';
import TeacherProfile from '../_components/TeacherProfile';

export const dynamic = 'force-dynamic';

async function getTeacherWithProfilePicture(id: string) {
  const teacher = await prisma.teacher.findUnique({
    where: { id },
    include: {
      classroomSubject: {
        include: {
          subject: true,
          classroom: true,
        },
      },
    },
  });
  if (!teacher) return null;

  const uri = process.env.DATABASE_URL;
  if (uri) {
    try {
      const client = new MongoClient(uri);
      await client.connect();
      const doc = await client.db().collection('Teacher').findOne(
        { _id: new ObjectId(id) },
        { projection: { profilePicture: 1, profilePictureId: 1 } }
      );
      await client.close();
      if (doc && (doc.profilePicture != null || doc.profilePictureId != null)) {
        return { ...teacher, profilePicture: doc.profilePicture ?? undefined, profilePictureId: doc.profilePictureId ?? undefined };
      }
    } catch (e) {
      console.error('Failed to fetch teacher profile picture:', e);
    }
  }
  return teacher;
}

const teacherViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  let teacher;
  try {
    teacher = await getTeacherWithProfilePicture(id);
  } catch (err) {
    console.error('error', err);
    teacher = null;
  }
  if (teacher == null) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <TeacherProfile teacher={teacher} />
    </div>
  );
};

export default teacherViewId;
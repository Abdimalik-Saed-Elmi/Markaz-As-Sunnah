import React from 'react'
import prisma from '@/prisma/client';
import UserProfile from '../_components/UserProfile';

const userViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let user;
  try {
    user = await prisma.user.findUnique({
      where: { id: id }
    });
  } catch (err) {
    console.error('error', err);
    user == null
  }
  // Convert null to undefined if necessary
  if (user == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <UserProfile user={user} />
    </div>
  )
}

export default userViewId
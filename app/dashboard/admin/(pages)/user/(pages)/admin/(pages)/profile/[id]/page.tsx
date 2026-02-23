import React from 'react'
import prisma from '@/prisma/client';
import AdminProfile from '../_components/AdminProfile';
const adminViewId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let admin;
  try {
    admin = await prisma.admin.findUnique({
      where: { id: id }, 
      include: {
        users: true,
      },
    });
  } catch (err) {
    console.error('error', err);
    admin == null
  }
  // Convert null to undefined if necessary
  if (admin == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <AdminProfile admin={admin} />
    </div>
  )
}

export default adminViewId
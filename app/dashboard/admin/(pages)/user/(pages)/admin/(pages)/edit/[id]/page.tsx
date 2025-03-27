import React from 'react'
import prisma from '@/prisma/client';
import AdminRegisterForm from '../../add/_components/AdminRegisterForm';
const adminFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let admin;
  try {
    admin = await prisma.admin.findUnique({ where: { id: id } });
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
      <AdminRegisterForm admin={admin} />
    </div>
  )
}

export default adminFormId
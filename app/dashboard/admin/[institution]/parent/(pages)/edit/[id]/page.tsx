import React from 'react'
import prisma from '@/prisma/client';
import ParentRegisterForm from '../../add/_components/ParentRegisterForm';
const parentFormId = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let parent;
  try {
    parent = await prisma.parent.findUnique({ where: { id: id } });
  } catch (err) {
    console.error('error', err);
    parent == null
  }
  // Convert null to undefined if necessary
  if (parent == undefined) {
    return (
      <div>
        not found
      </div>
    );
  }
  return (
    <div>
      <ParentRegisterForm parent={parent} />
    </div>
  )
}

export default parentFormId
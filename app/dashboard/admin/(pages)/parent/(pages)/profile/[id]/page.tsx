import React from 'react'
import prisma from '@/prisma/client';
import ParentRegisterForm from '../../add/_components/ParentRegisterForm';
import ParentProfile from '../_components/FinancierProfile';

const parentViewId =  async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let parent;
try {
    parent = await prisma.parent.findUnique({ where: { id: id }
    });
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
    <ParentProfile parent={parent}/>
    </div>
  )
}

export default parentViewId
import React from 'react'
import UserRegisterForm from '../../add/_components/UserForm';
import prisma from '@/prisma/client';
import { checkUserAccess } from '@/lib/roleRedirect';
const userFormId =  async ({ params }: { params: Promise<{ id: string }> }) => {
  await checkUserAccess(["superAdmin"]); 
  const { id } = await params;

  let user;
try {
    user = await prisma.user.findUnique({ where: { id: id } });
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
    <UserRegisterForm user={user}/>
    </div>
  )
}

export default userFormId
import React from 'react'
import prisma from '@/prisma/client';
import AdminRegisterForm from '../../add/_components/AdminRegisterForm';
import AdminProfile from '../_components/AdminProfile';
import { checkUserAccess } from '@/lib/roleRedirect';
const adminViewId =  async ({ params }: { params: Promise<{ id: string }> }) => {
   await checkUserAccess(["superAdmin","admin"]);
  const { id } = await params;

  let admin;
try {
    admin = await prisma.admin.findUnique({ where: { id: id }, include: {
      receivedInvoices: {
        include: {
          voyage: true,
          payments: true,
        },
      },
      shippedInvoices: {
        include: {
          voyage: true,
          payments: true,
        },
      },
      countries: true,
      cities: true,
    } });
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
    <AdminProfile admin={admin}/>
    </div>
  )
}

export default adminViewId
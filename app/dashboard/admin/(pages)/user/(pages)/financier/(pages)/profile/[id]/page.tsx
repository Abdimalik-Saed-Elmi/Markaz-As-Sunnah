import React from 'react'
import prisma from '@/prisma/client';
import FinancierRegisterForm from '../../add/_components/FinancierRegisterForm';
import FinancierProfile from '../_components/FinancierProfile';

const financierViewId =  async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  let financier;
try {
    financier = await prisma.financier.findUnique({ where: { id: id }
    });
  } catch (err) {
    console.error('error', err);
    financier == null
  }
  // Convert null to undefined if necessary
  if (financier == undefined) {
    return (
      <div>
       not found
      </div>
    );
  }
  return (
    <div>
    <FinancierProfile financier={financier}/>
    </div>
  )
}

export default financierViewId
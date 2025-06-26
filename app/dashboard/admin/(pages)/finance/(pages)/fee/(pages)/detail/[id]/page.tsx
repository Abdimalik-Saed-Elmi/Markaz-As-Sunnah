import React from 'react'
import FeeDetail from './_components/FeeDetail'

const FeeDetailPage =  async ({ params }: { params: Promise<{ id: string }> } ) => {
  // Await the params to get the actual id
  const { id } = await params;
  return (
    <FeeDetail id={id} />
  )
}

export default FeeDetailPage

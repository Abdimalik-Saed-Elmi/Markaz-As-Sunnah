import React from 'react'
import EditFeeForm from '../_components/EditFeeForm'

const EditFeePage =  async ({ params }: { params: Promise<{ id: string }> } ) => {
  // Await the params to get the actual id
  const { id } = await params;
  return (
    <EditFeeForm id={id} />
  )
}

export default EditFeePage

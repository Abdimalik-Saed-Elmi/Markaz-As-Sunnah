import React from "react";
import EditBookForm from "./_components/EditBookForm";

const EditBook = async ({ params }: { params: Promise<{ id: string }> } ) => {
  // Await the params to get the actual id
  const { id } = await params;
  return <EditBookForm id={id} />;
};

export default EditBook; 
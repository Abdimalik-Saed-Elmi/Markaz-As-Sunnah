import React from "react";
import ReturnBookForm from "./_components/ReturnBookForm";

const ReturnBook = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <ReturnBookForm id={id} />;
};

export default ReturnBook;
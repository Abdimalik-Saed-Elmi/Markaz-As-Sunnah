import React from "react";
import BorrowingRecordDetail from "./_components/BorrowingRecordDetail";

const RecordDetail = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <BorrowingRecordDetail id={id} />;
};

export default RecordDetail; 
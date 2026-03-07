import React from "react";
import AssignStudentClassroom from "./_components/AssignStudentClassroom";

const AddStudentPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  return (
      <AssignStudentClassroom id={id}/>
  );
};

export default AddStudentPage;

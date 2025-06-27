import FeeAssignmentForm from "../add/_components/AssignForm";
import prisma from "@/prisma/client";

export default async function EditFeeAssignmentPage({
  params,
}: {
  params: Promise<{ id: string }> ;
}) {
  const { id } = await params;
  
 if (!id) {
    return <div className="p-6 text-red-500">FeeAssignment ID is missing</div>;
  }
  const feeAssignment = await prisma.studentFee.findUnique({
    where: { id },
  });

  if (!feeAssignment) {
    return <div className="p-6 text-red-500">FeeAssignment not found</div>;
  }

  return <FeeAssignmentForm
    feeAssignment={feeAssignment}
  />;
}
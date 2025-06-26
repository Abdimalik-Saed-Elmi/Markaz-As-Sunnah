import CategoryForm from "../add/_components/CategoryForm";
import prisma from "@/prisma/client";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }> ;
}) {
  const { id } = await params;
  
 if (!id) {
    return <div className="p-6 text-red-500">Category ID is missing</div>;
  }
  const category = await prisma.feeCategory.findUnique({
    where: { id },
  });

  if (!category) {
    return <div className="p-6 text-red-500">Category not found</div>;
  }

  return <CategoryForm
    category={{
      id: category.id,
      name: category.name,
      description: category.description || undefined,
      isRequired: category.isRequired
    }}
  />;
}
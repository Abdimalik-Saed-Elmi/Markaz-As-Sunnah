import { notFound } from "next/navigation";
import prisma from "@/prisma/client";
import AcademicPeriodProfile from "../_components/AcademicPeriodProfile";

interface PageProps {
 params: Promise<{ id: string }>;
}

const AcademicPeriodProfilePage = async ({ params }: PageProps) => {
  // Fetch academic period with all related data
  const { id } = await params;
  const period = await prisma.academicPeriod.findUnique({
    where: { id,  },
    include: {
      classroom: {
        include: {
          grade: true,
          classroomSubjects: {
            include: {
              subject: true,
              teacher: true,
            }
          },
        }
      },
      exam: {
        include: {
          examType: true,
          classrooms: {
            include: {
              classroom: true,
            }
          }
        }
      },
      fees: {
        include: {
          student: true,
          category: true,
          // frequency: true,
        }
      },
      Invoice: {
        include: {
          student: true,
        }
      }
    }
  });

  if (!period) {
    return notFound();
  }

  return <AcademicPeriodProfile period={period} />;
};

export default AcademicPeriodProfilePage;
import prisma from "@/prisma/client";

export type ProgressionError = { error: string; status: 400 };

const UNIT_NAMES: Record<string, string> = {
  QURAAN: "QURAAN (Dugsi Quraan)",
  SCHOOL: "SCHOOL (Masjid/School)",
  UNIVERSITY: "UNIVERSITY (Jaamacad)",
};

/**
 * Check if a student can enroll in the given classroom based on unit progression.
 * Rule: Must complete QURAAN before SCHOOL; must complete SCHOOL before UNIVERSITY.
 * Returns null if enrollment is allowed, or { error, status: 400 } if not.
 */
export async function checkEnrollmentProgression(
  studentId: string,
  classroomId: string
): Promise<ProgressionError | null> {
  const classroom = await prisma.classroom.findUnique({
    where: { id: classroomId },
    include: {
      grade: {
        include: { unit: true },
      },
    },
  });

  if (!classroom?.grade) return null;
  const grade = classroom.grade;
  const targetUnit = grade.unit;
  // Backward compatibility: if grade has no unit, allow enrollment
  if (!targetUnit) return null;

  const targetOrder = targetUnit.order;
  if (targetOrder <= 1) return null; // QURAAN (first unit) always allowed

  // Get all units with order strictly less than target
  const requiredUnits = await prisma.institutionUnit.findMany({
    where: { order: { lt: targetOrder }, isActive: true },
    orderBy: { order: "asc" },
  });

  if (requiredUnits.length === 0) return null;

  const progress = await prisma.studentUnitProgress.findMany({
    where: {
      studentId,
      unitId: { in: requiredUnits.map((u) => u.id) },
    },
  });

  const completedUnitIds = new Set(
    progress.filter((p) => p.status === "COMPLETED").map((p) => p.unitId)
  );

  for (const u of requiredUnits) {
    if (!completedUnitIds.has(u.id)) {
      const requiredName = UNIT_NAMES[u.unitType] || u.name;
      const targetName = UNIT_NAMES[targetUnit.unitType] || targetUnit.name;
      return {
        error: `Student must complete ${requiredName} before enrolling in ${targetName}.`,
        status: 400,
      };
    }
  }

  return null;
}

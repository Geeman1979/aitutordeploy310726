import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_USERS = [
  { email: "admin@sandtonacademy.co.za", name: "Mr. David Sithole", password: "Admin123!", role: "ADMIN", grade: undefined as any, pin: undefined, linkedStudentId: undefined },
  { email: "n.dlamini@sandtonacademy.co.za", name: "Ms. Nomsa Dlamini", password: "Teacher123!", role: "TEACHER", grade: undefined as any, pin: undefined, linkedStudentId: undefined },
  { email: "thabo@student.co.za", name: "Thabo Nkosi", password: "Student123!", role: "STUDENT", grade: "G10", pin: "482910", linkedStudentId: undefined },
  { email: "priya@patel.co.za", name: "Mrs. Priya Patel", password: "Parent123!", role: "PARENT", grade: undefined as any, pin: undefined, linkedStudentId: undefined },
  { email: "maryke@aitutor.co.za", name: "Maryke", password: "Demo2025!", role: "PARENT", grade: undefined as any, pin: undefined, linkedStudentId: "sc1" },
  { email: "maryke.daughter@aitutor.co.za", name: "Maryke se dogter", password: "Demo2025!", role: "STUDENT", grade: "G10", pin: "629104", linkedStudentId: undefined },
  { email: "klara@testing.com", name: "Klara", password: "Demo2026!", role: "STUDENT", grade: "G10", pin: "847362", linkedStudentId: undefined },
  { email: "admin@testing.com", name: "Admin", password: "Demo2026!", role: "ADMIN", grade: undefined as any, pin: undefined, linkedStudentId: undefined },
];

async function main() {
  // Ensure school exists
  const school = await prisma.school.upsert({
    where: { name: "Sandton Academy" },
    update: {},
    create: { name: "Sandton Academy" },
  });

  for (const user of DEFAULT_USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        email: user.email,
        name: user.name,
        password: user.password,
        role: user.role as any,
        schoolId: school.id,
        grade: user.grade as any,
        pin: user.pin,
        linkedStudentId: user.linkedStudentId,
        language: "en",
      },
    });
  }

  console.log(`Seeded ${DEFAULT_USERS.length} users and 1 school`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

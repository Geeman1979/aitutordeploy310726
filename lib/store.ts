import { prisma } from "@/lib/prisma";

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  password: string;
  role: string;
  schoolId?: string;
  schoolName?: string;
  grade?: string;
  pin?: string;
  curriculum?: string;
  linkedStudentId?: string;
  language?: string;
  parentEmail?: string;
}

export async function findUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { school: { select: { name: true } } },
  });
  if (!user || user.password !== password) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as string,
    schoolId: user.schoolId,
    schoolName: user.school?.name || null,
    grade: user.grade as string || undefined,
    pin: user.pin || undefined,
    linkedStudentId: user.linkedStudentId || undefined,
    language: user.language,
  };
}

export async function getAllUsers() {
  const users = await prisma.user.findMany({ include: { school: true } });
  return users.map(u => ({
    ...u,
    schoolName: (u as any).school?.name,
    password: u.password,
  }));
}

export async function addUser(user: StoredUser) {
  const school = user.schoolName
    ? await prisma.school.upsert({
        where: { name: user.schoolName },
        update: {},
        create: { name: user.schoolName },
      })
    : null;

  await prisma.user.create({
    data: {
      email: user.email.toLowerCase().trim(),
      name: user.name,
      password: user.password,
      role: user.role as any,
      schoolId: school?.id || null,
      grade: user.grade as any,
      pin: user.pin,
      linkedStudentId: user.linkedStudentId,
      parentEmail: user.parentEmail,
      language: user.language || "en",
    },
  });
}

export async function deleteUser(email: string) {
  try {
    await prisma.user.delete({ where: { email: email.toLowerCase().trim() } });
    return true;
  } catch {
    return false;
  }
}

export async function updateUser(email: string, updates: Partial<StoredUser>) {
  const data: any = {};
  if (updates.name) data.name = updates.name;
  if (updates.role) data.role = updates.role as any;
  if (updates.grade) data.grade = updates.grade as any;
  if (updates.pin) data.pin = updates.pin;
  if (updates.linkedStudentId !== undefined) data.linkedStudentId = updates.linkedStudentId;
  if (updates.parentEmail !== undefined) data.parentEmail = updates.parentEmail;
  if (updates.schoolName) {
    const school = await prisma.school.upsert({
      where: { name: updates.schoolName },
      update: {},
      create: { name: updates.schoolName },
    });
    data.schoolId = school.id;
  }

  try {
    const user = await prisma.user.update({
      where: { email: email.toLowerCase().trim() },
      data,
      include: { school: true },
    });
    return { ...user, schoolName: (user as any).school?.name, password: user.password };
  } catch {
    return null;
  }
}

export async function resetPassword(email: string, newPassword: string) {
  try {
    await prisma.user.update({
      where: { email: email.toLowerCase().trim() },
      data: { password: newPassword },
    });
    return true;
  } catch {
    return false;
  }
}

// Schools
export async function getSchools() {
  const schools = await prisma.school.findMany({ orderBy: { name: "asc" } });
  if (schools.length === 0) {
    // Seed default schools
    const defaults = [
      "Sandton Academy",
      "Trailblazers Christian Academy",
      "Thornhill Primary School",
      "Laerskool Generaal Hendrik Schoeman",
      "Harties High",
      "Xanadu Private School",
      "Parktown High School",
      "St Mary's School",
      "Home Schooled",
    ];
    for (const name of defaults) {
      await prisma.school.upsert({ where: { name }, update: {}, create: { name } });
    }
    return defaults;
  }
  return schools.map(s => s.name);
}

export async function addSchool(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  await prisma.school.upsert({
    where: { name: trimmed },
    update: {},
    create: { name: trimmed },
  });
}

export async function importSchoolsCSV(csvText: string) {
  const names = csvText
    .split(/[\n,]+/)
    .map(s => s.trim())
    .filter(s => s.length > 1);
  let added = 0;
  for (const name of names) {
    try {
      await prisma.school.upsert({ where: { name }, update: {}, create: { name } });
      added++;
    } catch {}
  }
  return added;
}

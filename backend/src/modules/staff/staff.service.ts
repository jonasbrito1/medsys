import { UserRole } from '@prisma/client';
import { prisma } from '../../shared/database/prisma';

export class StaffService {
  async getDoctors() {
    return await prisma.user.findMany({
      where: {
        role: UserRole.DOCTOR,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async getAllStaff() {
    return await prisma.user.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }
}

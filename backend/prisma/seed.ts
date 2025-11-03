import { PrismaClient, UserRole, Gender, QueueTicketType, QueueTicketStatus, AppointmentStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Limpar dados existentes (cuidado em produção!)
  await prisma.auditLog.deleteMany();
  await prisma.prescriptionItem.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.labExam.deleteMany();
  await prisma.billing.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.queueTicket.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.medication.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemConfig.deleteMany();

  // 1. CRIAR USUÁRIOS
  console.log('👤 Criando usuários...');
  const passwordHash = await bcrypt.hash('senha123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Administrador',
      email: 'admin@hospital.com',
      passwordHash,
      role: UserRole.ADMIN,
      cpf: '12345678901',
      phone: '(11) 98765-4321',
    },
  });

  const doctor1 = await prisma.user.create({
    data: {
      name: 'Dr. João Silva',
      email: 'joao.silva@hospital.com',
      passwordHash,
      role: UserRole.DOCTOR,
      cpf: '23456789012',
      phone: '(11) 98765-4322',
    },
  });

  const doctor2 = await prisma.user.create({
    data: {
      name: 'Dra. Maria Santos',
      email: 'maria.santos@hospital.com',
      passwordHash,
      role: UserRole.DOCTOR,
      cpf: '34567890123',
      phone: '(11) 98765-4323',
    },
  });

  const nurse = await prisma.user.create({
    data: {
      name: 'Enfermeira Ana Costa',
      email: 'ana.costa@hospital.com',
      passwordHash,
      role: UserRole.NURSE,
      cpf: '45678901234',
      phone: '(11) 98765-4324',
    },
  });

  const receptionist = await prisma.user.create({
    data: {
      name: 'Recepcionista Carlos',
      email: 'carlos@hospital.com',
      passwordHash,
      role: UserRole.RECEPTIONIST,
      cpf: '56789012345',
      phone: '(11) 98765-4325',
    },
  });

  const pharmacist = await prisma.user.create({
    data: {
      name: 'Farmacêutico Pedro',
      email: 'pedro@hospital.com',
      passwordHash,
      role: UserRole.PHARMACIST,
      cpf: '67890123456',
      phone: '(11) 98765-4326',
    },
  });

  console.log(`✅ ${6} usuários criados`);

  // 2. CRIAR PACIENTES
  console.log('🏥 Criando pacientes...');
  const patients = await Promise.all([
    prisma.patient.create({
      data: {
        fullName: 'José Oliveira',
        cpf: '11122233344',
        rg: '123456789',
        birthDate: new Date('1980-05-15'),
        gender: Gender.MALE,
        phone: '(11) 91234-5678',
        email: 'jose.oliveira@email.com',
        addressStreet: 'Rua das Flores',
        addressNumber: '123',
        addressCity: 'São Paulo',
        addressState: 'SP',
        addressZip: '01234567',
        insurancePlan: 'Unimed',
        insuranceNumber: 'UNI123456',
        emergencyContactName: 'Maria Oliveira',
        emergencyContactPhone: '(11) 92345-6789',
      },
    }),
    prisma.patient.create({
      data: {
        fullName: 'Ana Paula Silva',
        cpf: '22233344455',
        rg: '987654321',
        birthDate: new Date('1992-08-22'),
        gender: Gender.FEMALE,
        phone: '(11) 93456-7890',
        email: 'ana.paula@email.com',
        addressStreet: 'Avenida Paulista',
        addressNumber: '456',
        addressCity: 'São Paulo',
        addressState: 'SP',
        addressZip: '01310100',
        insurancePlan: 'Bradesco Saúde',
        insuranceNumber: 'BRA789012',
      },
    }),
    prisma.patient.create({
      data: {
        fullName: 'Carlos Mendes',
        cpf: '33344455566',
        birthDate: new Date('1975-03-10'),
        gender: Gender.MALE,
        phone: '(11) 94567-8901',
        addressCity: 'São Paulo',
        addressState: 'SP',
      },
    }),
    prisma.patient.create({
      data: {
        fullName: 'Beatriz Costa',
        cpf: '44455566677',
        birthDate: new Date('2000-12-05'),
        gender: Gender.FEMALE,
        phone: '(11) 95678-9012',
        addressCity: 'São Paulo',
        addressState: 'SP',
        insurancePlan: 'SulAmérica',
        insuranceNumber: 'SUL345678',
      },
    }),
    prisma.patient.create({
      data: {
        fullName: 'Roberto Santos',
        cpf: '55566677788',
        birthDate: new Date('1965-07-18'),
        gender: Gender.MALE,
        phone: '(11) 96789-0123',
        addressCity: 'São Paulo',
        addressState: 'SP',
        allergies: 'Penicilina',
        chronicDiseases: 'Hipertensão',
      },
    }),
  ]);

  console.log(`✅ ${patients.length} pacientes criados`);

  // 3. CRIAR AGENDAMENTOS
  console.log('📅 Criando agendamentos...');
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  await prisma.appointment.createMany({
    data: [
      {
        patientId: patients[0].id,
        doctorId: doctor1.id,
        appointmentDate: new Date(now.setHours(10, 0, 0, 0)),
        specialty: 'Clínico Geral',
        status: AppointmentStatus.SCHEDULED,
      },
      {
        patientId: patients[1].id,
        doctorId: doctor2.id,
        appointmentDate: new Date(now.setHours(14, 30, 0, 0)),
        specialty: 'Cardiologia',
        status: AppointmentStatus.CONFIRMED,
      },
      {
        patientId: patients[2].id,
        doctorId: doctor1.id,
        appointmentDate: new Date(tomorrow.setHours(9, 0, 0, 0)),
        specialty: 'Clínico Geral',
        status: AppointmentStatus.SCHEDULED,
      },
    ],
  });

  console.log('✅ Agendamentos criados');

  // 4. CRIAR SENHAS DA FILA
  console.log('🎫 Criando senhas da fila...');
  await prisma.queueTicket.createMany({
    data: [
      {
        ticketNumber: 'N001',
        ticketType: QueueTicketType.N,
        patientId: patients[0].id,
        status: QueueTicketStatus.WAITING,
        priority: 1,
      },
      {
        ticketNumber: 'P001',
        ticketType: QueueTicketType.P,
        patientId: patients[1].id,
        status: QueueTicketStatus.CALLED,
        priority: 2,
        deskNumber: 1,
        calledAt: new Date(),
      },
      {
        ticketNumber: 'N002',
        ticketType: QueueTicketType.N,
        patientId: patients[2].id,
        status: QueueTicketStatus.WAITING,
        priority: 1,
      },
      {
        ticketNumber: 'U001',
        ticketType: QueueTicketType.U,
        patientId: patients[3].id,
        status: QueueTicketStatus.WAITING,
        priority: 3,
      },
    ],
  });

  console.log('✅ Senhas da fila criadas');

  // 5. CRIAR MEDICAMENTOS
  console.log('💊 Criando medicamentos...');
  const medications = await Promise.all([
    prisma.medication.create({
      data: {
        name: 'Paracetamol 500mg',
        genericName: 'Paracetamol',
        activeIngredient: 'Paracetamol',
        form: 'Comprimido',
        strength: '500mg',
        manufacturer: 'EMS',
        requiresPrescription: false,
        unitPrice: 8.50,
      },
    }),
    prisma.medication.create({
      data: {
        name: 'Amoxicilina 500mg',
        genericName: 'Amoxicilina',
        activeIngredient: 'Amoxicilina',
        form: 'Cápsula',
        strength: '500mg',
        manufacturer: 'Medley',
        requiresPrescription: true,
        unitPrice: 25.00,
      },
    }),
    prisma.medication.create({
      data: {
        name: 'Losartana 50mg',
        genericName: 'Losartana Potássica',
        activeIngredient: 'Losartana',
        form: 'Comprimido',
        strength: '50mg',
        manufacturer: 'Eurofarma',
        requiresPrescription: true,
        unitPrice: 15.00,
      },
    }),
  ]);

  console.log(`✅ ${medications.length} medicamentos criados`);

  // 6. CRIAR ESTOQUE
  console.log('📦 Criando estoque...');
  await prisma.inventory.createMany({
    data: [
      {
        medicationId: medications[0].id,
        batchNumber: 'LOT001',
        expiryDate: new Date('2026-12-31'),
        quantity: 500,
        minimumStock: 100,
        location: 'Prateleira A1',
      },
      {
        medicationId: medications[1].id,
        batchNumber: 'LOT002',
        expiryDate: new Date('2025-06-30'),
        quantity: 200,
        minimumStock: 50,
        location: 'Prateleira B2',
      },
      {
        medicationId: medications[2].id,
        batchNumber: 'LOT003',
        expiryDate: new Date('2027-03-15'),
        quantity: 300,
        minimumStock: 80,
        location: 'Prateleira C3',
      },
    ],
  });

  console.log('✅ Estoque criado');

  // 7. CONFIGURAÇÕES DO SISTEMA
  console.log('⚙️ Criando configurações do sistema...');
  await prisma.systemConfig.createMany({
    data: [
      {
        key: 'HOSPITAL_NAME',
        value: 'Hospital São Lucas',
        category: 'general',
      },
      {
        key: 'HOSPITAL_CNPJ',
        value: '12.345.678/0001-99',
        category: 'general',
      },
      {
        key: 'QUEUE_VOICE_ENABLED',
        value: 'true',
        category: 'queue',
      },
      {
        key: 'QUEUE_VOICE_LANGUAGE',
        value: 'pt-BR',
        category: 'queue',
      },
      {
        key: 'APPOINTMENT_DURATION_DEFAULT',
        value: '30',
        category: 'appointments',
      },
    ],
  });

  console.log('✅ Configurações criadas');

  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('\n📝 Credenciais de acesso:');
  console.log('   Email: admin@hospital.com');
  console.log('   Senha: senha123');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

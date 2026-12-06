import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123', 10);

  const vet = await prisma.user.upsert({
    where: { email: 'vet@patitassos.com' },
    update: {
      fullName: 'Refugio Patitas Chiapas',
      phone: '9611234567',
      role: 'VETERINARIO_REFUGIO',
      passwordHash,
    },
    create: {
      fullName: 'Refugio Patitas Chiapas',
      email: 'vet@patitassos.com',
      phone: '9611234567',
      role: 'VETERINARIO_REFUGIO',
      passwordHash,
    },
  });

  await prisma.user.upsert({
    where: { email: 'dueno@patitassos.com' },
    update: {
      fullName: 'Carlos Hernández',
      phone: '9619876543',
      role: 'DUENO_ADOPTANTE',
      passwordHash,
    },
    create: {
      fullName: 'Carlos Hernández',
      email: 'dueno@patitassos.com',
      phone: '9619876543',
      role: 'DUENO_ADOPTANTE',
      passwordHash,
    },
  });

  const initialPets = [
    {
      name: 'Luna',
      species: 'PERRO',
      breed: 'Mestizo',
      ageMonths: 10,
      description: 'Perrita cariñosa, juguetona y lista para encontrar un hogar responsable.',
      photoUrl: 'https://placehold.co/600x400/png?text=Luna',
      status: 'DISPONIBLE_ADOPCION',
    },
    {
      name: 'Michi',
      species: 'GATO',
      breed: 'Criollo',
      ageMonths: 6,
      description: 'Gatito curioso, dócil y acostumbrado a convivir en interiores.',
      photoUrl: 'https://placehold.co/600x400/png?text=Michi',
      status: 'DISPONIBLE_ADOPCION',
    },
  ];

  for (const petData of initialPets) {
    const existingPet = await prisma.pet.findFirst({
      where: {
        name: petData.name,
        ownerId: vet.id,
      },
    });

    if (!existingPet) {
      await prisma.pet.create({
        data: {
          ...petData,
          ownerId: vet.id,
        },
      });
    }
  }

  console.log('Seed completado correctamente.');
}

main()
  .catch((err) => {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

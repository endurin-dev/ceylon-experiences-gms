import { PrismaClient, ModuleName } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ALL_MODULES: ModuleName[] = [
  "GUESTS",
  "HOTELS",
  "BOOKINGS",
  "TOURS",
  "TRANSFERS",
  "EXCURSIONS",
  "SERVICES",
  "USERS",
  "ROLES",
  "IMPORTS",
  "SETTINGS",
  "AUDIT_LOG",
];

async function main() {
  // --- Roles -----------------------------------------------------------
  const superAdminRole = await prisma.role.upsert({
    where: { name: "SUPER_ADMIN" },
    update: {},
    create: { name: "SUPER_ADMIN", description: "Full system access", isSystem: true },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN", description: "Manages tourism data modules", isSystem: true },
  });

  const dataEntryRole = await prisma.role.upsert({
    where: { name: "DATA_ENTRY" },
    update: {},
    create: { name: "DATA_ENTRY", description: "Imports and adds records", isSystem: true },
  });

  // --- Permissions -------------------------------------------------------
  for (const mod of ALL_MODULES) {
    await prisma.permission.upsert({
      where: { roleId_module: { roleId: superAdminRole.id, module: mod } },
      update: {},
      create: {
        roleId: superAdminRole.id,
        module: mod,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canImport: true,
        canExport: true,
      },
    });
  }

  const adminModules: ModuleName[] = ["GUESTS", "HOTELS", "BOOKINGS", "TOURS", "TRANSFERS", "EXCURSIONS", "SERVICES"];
  for (const mod of adminModules) {
    await prisma.permission.upsert({
      where: { roleId_module: { roleId: adminRole.id, module: mod } },
      update: {},
      create: {
        roleId: adminRole.id,
        module: mod,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canImport: true,
        canExport: true,
      },
    });
  }

  const dataEntryModules: ModuleName[] = ["GUESTS", "HOTELS", "BOOKINGS", "TOURS", "TRANSFERS", "EXCURSIONS", "SERVICES", "IMPORTS"];
  for (const mod of dataEntryModules) {
    await prisma.permission.upsert({
      where: { roleId_module: { roleId: dataEntryRole.id, module: mod } },
      update: {},
      create: {
        roleId: dataEntryRole.id,
        module: mod,
        canView: true,
        canCreate: true,
        canEdit: false,
        canDelete: false,
        canImport: true,
        canExport: false,
      },
    });
  }

  // --- Default Super Admin account ---------------------------------------
  const email = process.env.SUPER_ADMIN_EMAIL ?? "admin@ceylonexperiences.com";
  const username = process.env.SUPER_ADMIN_USERNAME ?? "superadmin";
  const password = process.env.SUPER_ADMIN_PASSWORD ?? "ChangeMe123!";

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Super Admin",
      username,
      email,
      passwordHash,
      status: "ACTIVE",
      roleId: superAdminRole.id,
    },
  });

  const excursions = [
    {
      id: "seed-excursion-sigiriya",
      title: "Sigiriya Rock Fortress Sunrise Climb",
      description: "Climb the ancient rock fortress before dawn for sunrise views over the jungle.",
      imageUrl: "https://images.unsplash.com/photo-1612862862126-865765df2ded?q=80&w=1200",
      category: "Cultural",
      location: "Sigiriya",
      durationHours: 4,
      difficulty: "MODERATE" as const,
      price: 45,
    },
    {
      id: "seed-excursion-yala",
      title: "Yala National Park Safari",
      description: "A half-day jeep safari through Yala with an experienced local tracker.",
      imageUrl: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=1200",
      category: "Wildlife",
      location: "Yala",
      durationHours: 5,
      difficulty: "EASY" as const,
      price: 60,
    },
    {
      id: "seed-excursion-ella",
      title: "Nine Arch Bridge and Little Adam's Peak Hike",
      description: "Walk through tea country to Nine Arch Bridge, then hike Little Adam's Peak.",
      imageUrl: "https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?q=80&w=1200",
      category: "Adventure",
      location: "Ella",
      durationHours: 3,
      difficulty: "EASY" as const,
      price: 25,
    },
    {
      id: "seed-excursion-whales",
      title: "Mirissa Whale and Dolphin Watching",
      description: "An early-morning boat trip to spot whales and spinner dolphins in open water.",
      imageUrl: "https://images.unsplash.com/photo-1568430462989-44163eb1752f?q=80&w=1200",
      category: "Wildlife",
      location: "Mirissa",
      durationHours: 4,
      difficulty: "MODERATE" as const,
      price: 55,
    },
    {
      id: "seed-excursion-ayurveda",
      title: "Ayurvedic Spa and Herbal Steam Ritual",
      description: "Enjoy a traditional Ayurvedic massage and herbal steam treatment by the beach.",
      imageUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=1200",
      category: "Relaxation",
      location: "Bentota",
      durationHours: 2,
      difficulty: "EASY" as const,
      price: 40,
    },
    {
      id: "seed-excursion-tea",
      title: "Nuwara Eliya Tea Plantation Tour",
      description: "Tour a working tea factory and finish with a tasting of fresh Ceylon tea.",
      imageUrl: "https://images.unsplash.com/photo-1563822249366-3efb23b8e0c9?q=80&w=1200",
      category: "Cultural",
      location: "Nuwara Eliya",
      durationHours: 3,
      difficulty: "EASY" as const,
      price: 20,
    },
  ];

  for (const excursion of excursions) {
    await prisma.excursion.upsert({
      where: { id: excursion.id },
      update: excursion,
      create: excursion,
    });
  }

  const services = [
    { id: "seed-service-car-rental", title: "Car rental", description: "A comfortable car for independent days out or airport transfers.", category: "Transport", details: ["With or without driver", "Flexible daily rental", "Airport delivery available"], icon: "CarFront", accent: "from-[#1769aa] to-[#0a84ff]" },
    { id: "seed-service-van-rental", title: "Van rental", description: "Room for your whole group, luggage, and every scenic stop along the way.", category: "Transport", details: ["Up to 8 passengers", "Great for day trips", "Driver option available"], icon: "BusFront", accent: "from-[#166534] to-[#30d158]" },
    { id: "seed-service-bus-rental", title: "Bus rental", description: "Reliable group transport for larger parties, events, and multi-day tours.", category: "Transport", details: ["Small and large coaches", "Dedicated local driver", "Custom route planning"], icon: "BusFront", accent: "from-[#9a3412] to-[#ff9f0a]" },
    { id: "seed-service-bike-rental", title: "Bike rental", description: "Explore nearby streets, coastlines, and villages at your own pace.", category: "Transport", details: ["City and mountain bikes", "Helmet included", "Daily and weekly rates"], icon: "Bike", accent: "from-[#9f1239] to-[#ff375f]" },
    { id: "seed-service-surfing", title: "Surfing classes", description: "Learn the basics with a local instructor on Sri Lanka's warm southern coast.", category: "Activities", details: ["Beginner-friendly", "Board included", "Private lessons available"], icon: "Waves", accent: "from-[#075985] to-[#22d3ee]" },
    { id: "seed-service-guided-tour", title: "Guided day tour", description: "See more with a local guide who knows the quiet roads and best viewpoints.", category: "Activities", details: ["Custom itinerary", "Local guide included", "Hotel pickup available"], icon: "MapPinned", accent: "from-[#7c2d12] to-[#fb7185]" },
    { id: "seed-service-hotel-help", title: "Hotel assistance", description: "Need a room change, late checkout, or help arranging something at your stay?", category: "Stay support", details: ["Room requests", "Late checkout", "Special arrangements"], icon: "Hotel", accent: "from-[#4338ca] to-[#818cf8]" },
  ];

  for (const service of services) {
    await prisma.service.upsert({ where: { id: service.id }, update: service, create: service });
  }

  console.log("Seed complete.");
  console.log(`Super Admin login -> username: ${username}  email: ${email}`);
  console.log("Password is whatever was set in SUPER_ADMIN_PASSWORD (.env). Change it after first login.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

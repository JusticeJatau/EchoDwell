import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import Organization from "../models/Organization.js";
import Property from "../models/Property.js";
import PlatformSetting from "../models/PlatformSetting.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Inspection from "../models/Inspection.js";
import { seedProperties } from "../data/seedData.js";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Set MONGODB_URI in your environment before running seed:demo.");
  process.exit(1);
}

await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
console.log(`Connected to MongoDB: ${mongoose.connection.host}`);

const demoPassword = process.env.DEMO_PASSWORD || "DemoUser123!";
const now = new Date();
const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
const graceEnd = new Date(periodEnd.getTime() + 14 * 24 * 60 * 60 * 1000);

await PlatformSetting.findOneAndUpdate(
  { key: "main" },
  { $setOnInsert: { key: "main" } },
  { upsert: true, new: true },
);

async function upsertUser({ name, email, phone, role, verificationStatus = "approved" }) {
  let user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    user = new User({
      name,
      email: email.toLowerCase(),
      phone,
      password: demoPassword,
      role,
      emailVerified: true,
      emailVerifiedAt: now,
      verificationStatus,
      status: "active",
    });
  } else {
    user.name = name;
    user.phone = phone;
    user.role = role;
    user.emailVerified = true;
    user.verificationStatus = verificationStatus;
  }
  await user.save();
  return user;
}

const seeker = await upsertUser({
  name: "Amina Yusuf",
  email: "seeker@echodwell.demo",
  phone: "+2348030001001",
  role: "seeker",
  verificationStatus: "not_started",
});

const owner = await upsertUser({
  name: "Ibrahim Musa",
  email: "owner@echodwell.demo",
  phone: "+2348030001002",
  role: "owner",
});

const agencyAdmin = await upsertUser({
  name: "Chinedu Okafor",
  email: "agency@echodwell.demo",
  phone: "+2348030001003",
  role: "agency_admin",
});

const agent = await upsertUser({
  name: "Zainab Bello",
  email: "agent@echodwell.demo",
  phone: "+2348030001004",
  role: "agent",
});

async function upsertOrg({ name, type, ownerUser }) {
  let org = await Organization.findOne({ owner: ownerUser._id });
  if (!org) {
    org = await Organization.create({
      name,
      type,
      owner: ownerUser._id,
      phone: ownerUser.phone,
      verificationStatus: "approved",
      subscription: {
        status: "active",
        planType: type,
        billingCycle: "monthly",
        activatedAt: now,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        gracePeriodEndsAt: graceEnd,
      },
    });
  }
  if (!ownerUser.organization) {
    ownerUser.organization = org._id;
    await ownerUser.save();
  }
  return org;
}

const ownerOrg = await upsertOrg({
  name: "Musa Courtyard Properties",
  type: "individual",
  ownerUser: owner,
});

const agencyOrg = await upsertOrg({
  name: "HavenGate Realty Partners",
  type: "agency",
  ownerUser: agencyAdmin,
});

const agentOrg = await upsertOrg({
  name: "Bello Property Advisory",
  type: "individual",
  ownerUser: agent,
});

const seededPropertyDocs = [];
for (const item of seedProperties) {
  const isAgency = item.managementType === "agency";
  const isAgent = item.managementType === "agent";
  const managerUser = isAgency ? agencyAdmin : isAgent ? agent : owner;
  const org = isAgency ? agencyOrg : isAgent ? agentOrg : ownerOrg;

  const doc = await Property.findOneAndUpdate(
    { slug: item.slug },
    {
      $set: {
        title: item.title,
        slug: item.slug,
        description: item.description,
        owner: managerUser._id,
        organization: org._id,
        manager: managerUser._id,
        managementType: item.managementType,
        propertyType: item.propertyType,
        location: item.location,
        amenities: item.amenities,
        utilities: item.utilities,
        media: item.media,
        units: item.units.map(({ _id, ...unit }) => unit),
        listingStatus: "published",
        lastConfirmedAvailableAt: now,
        views: item.views,
        saves: item.saves,
        promotion: item.promotion,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  seededPropertyDocs.push(doc);
}

const primaryProperty = seededPropertyDocs[0];
const primaryUnit = primaryProperty.units[0];

if (primaryProperty && primaryUnit) {
  let conversation = await Conversation.findOne({
    property: primaryProperty._id,
    unit: primaryUnit._id,
    seeker: seeker._id,
  });
  if (!conversation) {
    conversation = await Conversation.create({
      property: primaryProperty._id,
      unit: primaryUnit._id,
      seeker: seeker._id,
      owner: primaryProperty.owner,
      participants: [seeker._id, primaryProperty.owner],
      lastMessageAt: now,
    });
    await Message.create([
      {
        conversation: conversation._id,
        sender: seeker._id,
        body: "Hello, is the 2-Bedroom Courtyard Flat still available for viewing this week?",
        readBy: [seeker._id, primaryProperty.owner],
      },
      {
        conversation: conversation._id,
        sender: primaryProperty.owner,
        body: "Yes, two units are currently open. We can arrange a free inspection tomorrow morning.",
        readBy: [primaryProperty.owner],
      },
    ]);
  }

  const existingInspection = await Inspection.findOne({
    property: primaryProperty._id,
    unit: primaryUnit._id,
    seeker: seeker._id,
  });
  if (!existingInspection) {
    await Inspection.create({
      property: primaryProperty._id,
      unit: primaryUnit._id,
      seeker: seeker._id,
      owner: primaryProperty.owner,
      proposedBy: seeker._id,
      scheduledFor: new Date(now.getTime() + 48 * 60 * 60 * 1000),
      note: "Prefer morning inspection around 10:00 AM.",
      status: "confirmed",
    });
  }
}

console.log(`Seeded ${seededPropertyDocs.length} properties and demo accounts (password: ${demoPassword})`);
console.log("Demo logins: seeker@echodwell.demo | owner@echodwell.demo | agency@echodwell.demo | agent@echodwell.demo");
process.exit(0);

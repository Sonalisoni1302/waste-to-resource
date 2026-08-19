const dns = require('dns');
dns.setServers(['1.1.1.1']);

const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
require('dotenv').config();

const User = require('../models/User');
const Listing = require('../models/Listing');

// Configuration
const MONGO_URI = process.env.MONGODB_URI;
const COMMON_PASSWORD = process.env.SEED_PASSWORD;
const NUM_USERS = 10; // 5 sellers, 5 buyers
const NUM_LISTINGS = 75; // between 50-100
const CLEAR_BEFORE = true; // delete previously seeded users/listings using the seed email domain
const SEED_EMAIL_DOMAIN = 'waste2resource.com';

const WASTE_TYPES = ['Plastic', 'Paper', 'Metal', 'Textile', 'E-waste', 'Construction'];
const STATUS_VALUES = ['available', 'sold'];

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

async function connect() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
}

async function clearSeeded() {
  // Remove users created by previous runs (identified by seed email domain)
  const seededUsers = await User.find({ email: new RegExp(`@${SEED_EMAIL_DOMAIN}$`, 'i') });
  const seededUserIds = seededUsers.map(u => u._id);

  if (seededUserIds.length) {
    console.log(`Removing ${seededUserIds.length} previously seeded users and their listings...`);
    await Listing.deleteMany({ seller: { $in: seededUserIds } });
    await User.deleteMany({ _id: { $in: seededUserIds } });
  } else {
    console.log('No previously seeded users found.');
  }
}

async function createUsers() {
  const users = [];

  for (let i = 0; i < NUM_USERS; i++) {
    const role = i < NUM_USERS / 2 ? 'seller' : 'buyer';
    const name = faker.person.fullName();
    const email = `${role}${i + 1}@${SEED_EMAIL_DOMAIN}`;
    const location = `${faker.location.city()}, ${faker.location.state()} `;
    const phone = faker.phone.number('+1-###-###-####');

    const user = new User({
      name,
      email,
      password: COMMON_PASSWORD, // will be hashed by pre-save hook
      role,
      location,
      phone,
      profileImage: faker.image.avatar(),
      rating: parseFloat((Math.random() * 5).toFixed(2))
    });

    const saved = await user.save();
    users.push(saved);
    console.log(`Created user: ${saved.email} (${saved.role})`);
  }

  return users;
}

async function createListings(sellers) {
  const listings = [];

  for (let i = 0; i < NUM_LISTINGS; i++) {
    const seller = sellers[Math.floor(Math.random() * sellers.length)];
    const wasteType = randomFrom(WASTE_TYPES);
    const weight = parseFloat((Math.random() * 200 + 0.5).toFixed(2)); // 0.5kg - 200.5kg
    const price = parseFloat((Math.random() * 500 + 5).toFixed(2));
    const title = `${faker.commerce.productAdjective()} ${wasteType} Waste`;
    const description = faker.lorem.paragraph().slice(0, 400) + ' ' + faker.lorem.sentence();
    const imageUrl = `https://picsum.photos/seed/${faker.string.alpha(8)}/800/600`;
    const location = `${faker.location.city()}, ${faker.location.state()}`;
    const status = Math.random() < 0.9 ? 'available' : 'sold';

    const listing = new Listing({
      seller: seller._id,
      title,
      wasteType,
      weight,
      price,
      description,
      imageUrl,
      location,
      status
    });

    const saved = await listing.save();
    listings.push(saved);
    if ((i + 1) % 10 === 0) console.log(`Created ${i + 1} listings...`);
  }

  return listings;
}

async function seed() {
  try {
    console.log('Connecting to MongoDB:', MONGO_URI);
    await connect();
    console.log('Connected');

    if (CLEAR_BEFORE) {
      await clearSeeded();
    }

    // Create users
    const createdUsers = await createUsers();
    const sellers = createdUsers.filter(u => u.role === 'seller');
    const buyers = createdUsers.filter(u => u.role === 'buyer');

    // Create listings
    const createdListings = await createListings(sellers);

    // Print table of generated credentials
    const tableData = createdUsers.map(u => ({ Email: u.email, Role: u.role }));
    console.log('\nSeeded Users:');
    console.table(tableData);
    console.log('Common password for all seeded users:', COMMON_PASSWORD);

    console.log(`\nSummary: Users=${createdUsers.length}, Listings=${createdListings.length}`);

  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

if (require.main === module) {
  seed();
}

module.exports = { seed };

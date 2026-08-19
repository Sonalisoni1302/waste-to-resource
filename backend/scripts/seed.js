/**
 * Database Seed Script — Waste2Resource
 * -------------------------------------
 * Wipes and repopulates the database with realistic, relationally-consistent
 * sample data across every collection used by the app:
 *   Users -> Listings -> Requests -> Chats -> Notifications -> Favorites
 *   -> Orders -> SimpleTransactions
 *
 * Run with:  npm run seed   (defined in package.json -> node scripts/seed.js)
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Listing = require('../models/Listing');
const Request = require('../models/Request');
const Chat = require('../models/Chat');
const Notification = require('../models/Notification');
const Favorite = require('../models/Favorite');
const Order = require('../models/Order');
const SimpleTransaction = require('../models/SimpleTransaction');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/waste2resource';

// A placeholder image that always resolves (required field on Listing)
const PLACEHOLDER_IMG = 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg';

// ---------------------------------------------------------------------------
// Source data
// ---------------------------------------------------------------------------

const usersSeed = [
  { name: 'Admin User', email: 'admin@waste2resource.com', password: 'admin123', role: 'admin', location: 'Chicago, IL', phone: '+1-555-0100', rating: 5 },

  { name: 'John Carter', email: 'john.seller@example.com', password: 'password123', role: 'seller', location: 'New York, NY', phone: '+1-555-0101', rating: 4.6 },
  { name: 'Mike Rodriguez', email: 'mike.recycler@example.com', password: 'password123', role: 'seller', location: 'Houston, TX', phone: '+1-555-0104', rating: 4.3 },
  { name: 'Priya Patel', email: 'priya.scrapyard@example.com', password: 'password123', role: 'seller', location: 'Austin, TX', phone: '+1-555-0106', rating: 4.8 },
  { name: 'Tom Nguyen', email: 'tom.metalworks@example.com', password: 'password123', role: 'seller', location: 'Seattle, WA', phone: '+1-555-0107', rating: 4.1 },

  { name: 'Jane Bennett', email: 'jane.buyer@example.com', password: 'password123', role: 'buyer', location: 'Los Angeles, CA', phone: '+1-555-0102', rating: 4.7 },
  { name: 'Sarah Green', email: 'sarah.green@example.com', password: 'password123', role: 'buyer', location: 'Phoenix, AZ', phone: '+1-555-0105', rating: 4.4 },
  { name: 'David Kim', email: 'david.kim@example.com', password: 'password123', role: 'buyer', location: 'San Diego, CA', phone: '+1-555-0108', rating: 4.0 },
];

// wasteType must be one of: Plastic, Paper, Metal, Textile, E-waste, Construction
const listingsSeed = [
  { title: 'Clean PET Plastic Bottles (Baled)', wasteType: 'Plastic', weight: 120, price: 96.00, description: 'Baled, food-grade PET bottles, sorted by color and rinsed. Ready for reprocessing.', location: 'New York, NY' },
  { title: 'HDPE Plastic Drums - Industrial', wasteType: 'Plastic', weight: 60, price: 45.00, description: 'Used HDPE drums from a food-processing facility, cleaned and crushed.', location: 'Austin, TX' },
  { title: 'Mixed Aluminum Cans', wasteType: 'Metal', weight: 200, price: 420.00, description: 'Mixed aluminum beverage cans, compacted into bales. Sourced from municipal recycling.', location: 'Houston, TX' },
  { title: 'Copper Wire Offcuts', wasteType: 'Metal', weight: 35, price: 280.00, description: 'Bare bright copper wire offcuts from electrical installation work, no insulation.', location: 'Seattle, WA' },
  { title: 'Scrap Steel Beams & Rebar', wasteType: 'Metal', weight: 500, price: 175.00, description: 'Mixed steel beams and rebar from a demolition site. Cut into manageable lengths.', location: 'Houston, TX' },
  { title: 'Shredded Office Paper', wasteType: 'Paper', weight: 80, price: 24.00, description: 'Bulk shredded white office paper, dry and free of contaminants.', location: 'Los Angeles, CA' },
  { title: 'Cardboard Boxes - Flattened', wasteType: 'Paper', weight: 150, price: 45.00, description: 'Flattened corrugated cardboard from a warehouse, baled and dry.', location: 'New York, NY' },
  { title: 'Used Cotton Textile Scraps', wasteType: 'Textile', weight: 90, price: 54.00, description: 'Post-industrial cotton fabric offcuts, sorted by color, suitable for rag or fiber recycling.', location: 'Phoenix, AZ' },
  { title: 'Denim Fabric Remnants', wasteType: 'Textile', weight: 45, price: 36.00, description: 'Clean denim remnants from a garment factory, bundled in 20kg bales.', location: 'Austin, TX' },
  { title: 'E-Waste: Desktop Computers', wasteType: 'E-waste', weight: 30, price: 210.00, description: 'Decommissioned office desktops with motherboards intact, data wiped and certified.', location: 'Seattle, WA' },
  { title: 'E-Waste: Mixed Circuit Boards', wasteType: 'E-waste', weight: 12, price: 340.00, description: 'Mixed PCBs pulled from consumer electronics, ideal for precious-metal recovery.', location: 'Houston, TX' },
  { title: 'Construction Concrete Rubble', wasteType: 'Construction', weight: 800, price: 60.00, description: 'Crushed concrete rubble from a foundation demolition, screened to remove rebar.', location: 'Austin, TX' },
  { title: 'Reclaimed Timber Offcuts', wasteType: 'Construction', weight: 220, price: 88.00, description: 'Untreated timber offcuts from a framing project, kiln-dried and splinter-free.', location: 'New York, NY' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pick(arr, i) {
  return arr[i % arr.length];
}

async function connect() {
  console.log('🔗 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log(`✅ Connected to MongoDB (${MONGODB_URI})`);
}

async function clearCollections() {
  console.log('🧹 Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Listing.deleteMany({}),
    Request.deleteMany({}),
    Chat.deleteMany({}),
    Notification.deleteMany({}),
    Favorite.deleteMany({}),
    Order.deleteMany({}),
    SimpleTransaction.deleteMany({}),
  ]);
  console.log('✅ Collections cleared');
}

async function seedUsers() {
  console.log('👤 Creating users...');
  const created = [];
  for (const data of usersSeed) {
    // Password is hashed automatically by the User pre('save') hook
    const user = await new User(data).save();
    created.push(user);
    console.log(`   + ${user.role.padEnd(6)} ${user.name} <${user.email}>`);
  }
  return created;
}

async function seedListings(users) {
  console.log('📦 Creating listings...');
  const sellers = users.filter((u) => u.role === 'seller');
  const created = [];
  for (let i = 0; i < listingsSeed.length; i++) {
    const seller = pick(sellers, i);
    const listing = await new Listing({
      ...listingsSeed[i],
      seller: seller._id,
      imageUrl: PLACEHOLDER_IMG,
      status: 'available',
    }).save();
    created.push(listing);
    console.log(`   + [${listing.wasteType}] ${listing.title} — $${listing.price} (seller: ${seller.name})`);
  }
  return created;
}

async function seedRequestsChatsAndNotifications(users, listings) {
  console.log('🤝 Creating requests, chats & notifications...');
  const buyers = users.filter((u) => u.role === 'buyer');

  // Scenario definitions: [listingIndex, buyerIndex, requestStatus, negotiate?]
  const scenarios = [
    { listingIdx: 0, buyerIdx: 0, status: 'accepted', negotiate: true, offerDelta: -10 },
    { listingIdx: 2, buyerIdx: 1, status: 'pending', negotiate: false },
    { listingIdx: 5, buyerIdx: 2, status: 'accepted', negotiate: false },
    { listingIdx: 9, buyerIdx: 0, status: 'rejected', negotiate: false },
    { listingIdx: 11, buyerIdx: 1, status: 'pending', negotiate: true, offerDelta: -15 },
  ];

  const createdRequests = [];
  const createdChats = [];

  for (const scenario of scenarios) {
    const listing = listings[scenario.listingIdx];
    const buyer = pick(buyers, scenario.buyerIdx);
    const seller = listing.seller;

    const offerPrice = scenario.negotiate ? Math.max(1, listing.price + scenario.offerDelta) : undefined;

    const request = await new Request({
      buyer: buyer._id,
      seller,
      listing: listing._id,
      message: `Hi, I'm interested in your "${listing.title}" listing. Is it still available?`,
      status: scenario.status,
      responseMessage:
        scenario.status === 'accepted'
          ? 'Sounds good, happy to work with you on this.'
          : scenario.status === 'rejected'
          ? 'Sorry, this has already been promised to another buyer.'
          : undefined,
      offerPrice,
      negotiatedPrice: scenario.negotiate && scenario.status === 'accepted' ? offerPrice : undefined,
      isNegotiated: Boolean(scenario.negotiate && scenario.status === 'accepted'),
    }).save();
    createdRequests.push(request);
    console.log(`   + Request (${request.status}): ${buyer.name} -> listing "${listing.title}"`);

    // Every request gets a matching chat thread (1:1 per schema's unique index)
    const chat = await new Chat({
      participants: [buyer._id, seller],
      listing: listing._id,
      request: request._id,
      negotiatedPrice: request.negotiatedPrice || null,
      isNegotiated: request.isNegotiated,
      status: scenario.status === 'rejected' ? 'closed' : 'active',
      messages: [
        {
          sender: buyer._id,
          text: `Hi! Is the "${listing.title}" still available? I'd like ${listing.weight}kg if possible.`,
        },
        ...(scenario.negotiate
          ? [{ sender: buyer._id, text: `Would you take $${offerPrice.toFixed(2)} for the full lot?` }]
          : []),
        {
          sender: seller,
          text:
            scenario.status === 'accepted'
              ? "Yes, it's available — let's go ahead with that."
              : scenario.status === 'rejected'
              ? 'Sorry, this one is already spoken for.'
              : "Yes it's still available, let me know if you'd like to proceed.",
        },
      ],
    }).save();

    chat.lastMessage = chat.messages[chat.messages.length - 1].text;
    chat.lastMessageAt = chat.messages[chat.messages.length - 1].createdAt || new Date();
    await chat.save();
    createdChats.push(chat);

    // Notifications for both sides of the interaction
    await new Notification({
      user: seller,
      sender: buyer._id,
      senderName: buyer.name,
      senderRole: 'buyer',
      type: 'request',
      title: 'New request received',
      message: `${buyer.name} sent a request for "${listing.title}".`,
      referenceId: request._id,
      referenceType: 'request',
      isRead: scenario.status !== 'pending',
    }).save();

    await new Notification({
      user: buyer._id,
      sender: seller,
      senderName: users.find((u) => u._id.equals(seller)).name,
      senderRole: 'seller',
      type: 'status',
      title: `Request ${request.status}`,
      message: `Your request for "${listing.title}" was ${request.status}.`,
      referenceId: request._id,
      referenceType: 'request',
      isRead: false,
    }).save();
  }

  console.log(`   ✅ ${createdRequests.length} requests, ${createdChats.length} chats created`);
  return { requests: createdRequests, chats: createdChats };
}

async function seedFavorites(users, listings) {
  console.log('⭐ Creating favorites...');
  const buyers = users.filter((u) => u.role === 'buyer');
  const favoritePairs = [
    [0, 0], [0, 3], [0, 6], // Jane favorites listings 0,3,6
    [1, 1], [1, 4],          // Sarah favorites listings 1,4
    [2, 2], [2, 9],          // David favorites listings 2,9
  ];

  let count = 0;
  for (const [buyerIdx, listingIdx] of favoritePairs) {
    await new Favorite({
      user: pick(buyers, buyerIdx)._id,
      listing: listings[listingIdx]._id,
    }).save();
    count++;
  }
  console.log(`   ✅ ${count} favorites created`);
}

async function seedOrdersAndTransactions(users, listings) {
  console.log('💳 Creating orders & completed transactions...');
  const buyers = users.filter((u) => u.role === 'buyer');

  // Pick a few listings to mark as "sold" via completed deals
  const deals = [
    { listingIdx: 3, buyerIdx: 2, quantity: 35, status: 'delivered', paymentStatus: 'paid', paymentMethod: 'credit_card' },
    { listingIdx: 7, buyerIdx: 1, quantity: 90, status: 'shipped', paymentStatus: 'paid', paymentMethod: 'bank_transfer' },
    { listingIdx: 10, buyerIdx: 0, quantity: 12, status: 'confirmed', paymentStatus: 'pending', paymentMethod: 'cash_on_delivery' },
  ];

  let orderCount = 0;
  let txCount = 0;

  for (const deal of deals) {
    const listing = listings[deal.listingIdx];
    const buyer = pick(buyers, deal.buyerIdx);
    const seller = users.find((u) => u._id.equals(listing.seller));

    const order = new Order({
      buyerId: buyer._id,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      sellerId: seller._id,
      sellerName: seller.name,
      sellerEmail: seller.email,
      listingId: listing._id,
      listingTitle: listing.title,
      listingImage: listing.imageUrl,
      quantity: deal.quantity,
      unitPrice: Number((listing.price / listing.weight).toFixed(2)),
      totalPrice: Number(((listing.price / listing.weight) * deal.quantity).toFixed(2)),
      status: deal.status,
      paymentStatus: deal.paymentStatus,
      paymentMethod: deal.paymentMethod,
      paymentDate: deal.paymentStatus === 'paid' ? new Date() : undefined,
      paidAt: deal.paymentStatus === 'paid' ? new Date() : undefined,
      shippingAddress: {
        street: '123 Green Way',
        city: buyer.location.split(',')[0]?.trim() || 'Unknown',
        state: buyer.location.split(',')[1]?.trim() || '',
        zipCode: '00000',
        country: 'USA',
      },
      shippingCarrier: 'local_courier',
      buyerNotes: 'Please deliver during business hours.',
    });
    await order.save();
    orderCount++;
    console.log(`   + Order ${order.orderId}: ${buyer.name} <- "${listing.title}" (${order.status})`);

    // Matching completed marketplace transaction record + mark listing sold
    await new SimpleTransaction({
      buyer: buyer._id,
      seller: seller._id,
      listing: listing._id,
      agreedPrice: order.totalPrice,
      status: deal.status === 'delivered' ? 'completed' : 'accepted',
    }).save();
    txCount++;

    if (deal.status === 'delivered') {
      await Listing.findByIdAndUpdate(listing._id, { status: 'sold' });
    }

    // Order-related notification for the seller
    await new Notification({
      user: seller._id,
      sender: buyer._id,
      senderName: buyer.name,
      senderRole: 'buyer',
      type: 'order',
      title: 'New order placed',
      message: `${buyer.name} placed an order for "${listing.title}" (${order.orderId}).`,
      referenceId: order._id,
      referenceType: 'order',
      isRead: false,
    }).save();
  }

  console.log(`   ✅ ${orderCount} orders, ${txCount} transactions created`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function seed() {
  try {
    await connect();
    await clearCollections();

    const users = await seedUsers();
    const listings = await seedListings(users);
    await seedRequestsChatsAndNotifications(users, listings);
    await seedFavorites(users, listings);
    await seedOrdersAndTransactions(users, listings);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('📊 Summary:');
    console.log(`   Users:         ${await User.countDocuments()}`);
    console.log(`   Listings:      ${await Listing.countDocuments()}`);
    console.log(`   Requests:      ${await Request.countDocuments()}`);
    console.log(`   Chats:         ${await Chat.countDocuments()}`);
    console.log(`   Notifications: ${await Notification.countDocuments()}`);
    console.log(`   Favorites:     ${await Favorite.countDocuments()}`);
    console.log(`   Orders:        ${await Order.countDocuments()}`);
    console.log(`   Transactions:  ${await SimpleTransaction.countDocuments()}`);

    console.log('\n👤 Login credentials (all seeded users):');
    console.log('   Admin:  admin@waste2resource.com / admin123');
    console.log('   Seller: john.seller@example.com / password123');
    console.log('   Seller: mike.recycler@example.com / password123');
    console.log('   Seller: priya.scrapyard@example.com / password123');
    console.log('   Seller: tom.metalworks@example.com / password123');
    console.log('   Buyer:  jane.buyer@example.com / password123');
    console.log('   Buyer:  sarah.green@example.com / password123');
    console.log('   Buyer:  david.kim@example.com / password123');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

if (require.main === module) {
  seed();
}

module.exports = { seed };
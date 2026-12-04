import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import admin from 'firebase-admin';

const keyPath = new URL('../serviceAccountKey.json', import.meta.url);
if (!existsSync(keyPath)) {
  console.error('Missing serviceAccountKey.json. Download a Firebase Admin SDK private key and place it in the project root.');
  process.exit(1);
}

const serviceAccount = JSON.parse(await readFile(keyPath, 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();
const auth = admin.auth();
const now = admin.firestore.FieldValue.serverTimestamp();

const providers = [
  { id: 'demo-provider-ahmed', fullName: 'Ahmed Hassan', email: 'ahmed.provider@beitak-demo.com', phone: '01000001001', specialty: 'ac', location: 'Smouha, Alexandria', bio: 'Experienced AC technician specializing in maintenance, installation, and cooling issues.', hourlyRate: 350, rating: 4.9, reviewsCount: 28 },
  { id: 'demo-provider-mariam', fullName: 'Mariam Adel', email: 'mariam.provider@beitak-demo.com', phone: '01000001002', specialty: 'cleaning', location: 'Sidi Gaber, Alexandria', bio: 'Professional home cleaning specialist focused on detailed and reliable service.', hourlyRate: 250, rating: 4.8, reviewsCount: 19 },
  { id: 'demo-provider-omar', fullName: 'Omar Tarek', email: 'omar.provider@beitak-demo.com', phone: '01000001003', specialty: 'electricity', location: 'Gleem, Alexandria', bio: 'Residential electrician for lighting, wiring, and electrical troubleshooting.', hourlyRate: 300, rating: 4.7, reviewsCount: 16 },
  { id: 'demo-provider-salma', fullName: 'Salma Nabil', email: 'salma.provider@beitak-demo.com', phone: '01000001004', specialty: 'painting', location: 'Miami, Alexandria', bio: 'Interior painting and wall finishing with careful preparation and clean results.', hourlyRate: 280, rating: 4.9, reviewsCount: 22 },
  { id: 'demo-provider-mahmoud', fullName: 'Mahmoud Ali', email: 'mahmoud.provider@beitak-demo.com', phone: '01000001005', specialty: 'plumbing', location: 'Stanley, Alexandria', bio: 'Plumbing repairs, leak detection, and water heater installation.', hourlyRate: 220, rating: 4.6, reviewsCount: 14 },
];
const customers = [
  { id: 'demo-customer-nour', fullName: 'Nour Mohamed', email: 'nour.customer@beitak-demo.com', phone: '01000002001' },
  { id: 'demo-customer-youssef', fullName: 'Youssef Samir', email: 'youssef.customer@beitak-demo.com', phone: '01000002002' },
  { id: 'demo-customer-laila', fullName: 'Laila Ahmed', email: 'laila.customer@beitak-demo.com', phone: '01000002003' },
];

async function ensureAuthUser(person, role) {
  try {
    const user = await auth.getUserByEmail(person.email).catch(async (error) => {
      if (error.code !== 'auth/user-not-found') throw error;
      return auth.createUser({ email: person.email, password: 'BaitakDemo!2026', displayName: person.fullName, emailVerified: true });
    });
    await auth.updateUser(user.uid, { displayName: person.fullName, emailVerified: true });
    return { ...person, uid: user.uid, role };
  } catch (error) {
    console.error(`Could not prepare ${person.email}:`, error.message);
    throw error;
  }
}

const providerUsers = await Promise.all(providers.map((p) => ensureAuthUser(p, 'provider')));
const customerUsers = await Promise.all(customers.map((c) => ensureAuthUser(c, 'customer')));
const batch = db.batch();

for (const p of providerUsers) {
  batch.set(db.collection('users').doc(p.uid), { fullName: p.fullName, email: p.email, phone: p.phone, role: 'provider', specialty: p.specialty, createdAt: now }, { merge: true });
  batch.set(db.collection('providers').doc(p.uid), { fullName: p.fullName, specialty: p.specialty, avatar: '', location: p.location, bio: p.bio, hourlyRate: p.hourlyRate, rating: p.rating, reviewsCount: p.reviewsCount, status: 'Verified', createdAt: now, updatedAt: now }, { merge: true });
}
for (const c of customerUsers) {
  batch.set(db.collection('users').doc(c.uid), { fullName: c.fullName, email: c.email, phone: c.phone, role: 'customer', createdAt: now }, { merge: true });
}

const services = [
  ['demo-service-ac-cleaning', providerUsers[0], 'AC Deep Cleaning', 'ac', 'Indoor and outdoor unit cleaning with airflow and cooling checks.', 300],
  ['demo-service-ac-install', providerUsers[0], 'AC Installation', 'ac', 'Professional split AC installation and basic operation testing.', 650],
  ['demo-service-home-clean', providerUsers[1], 'Deep Home Cleaning', 'cleaning', 'Detailed cleaning for kitchens, bathrooms, floors, and living spaces.', 500],
  ['demo-service-regular-clean', providerUsers[1], 'Regular Apartment Cleaning', 'cleaning', 'Reliable routine cleaning for apartments and small homes.', 250],
  ['demo-service-lighting', providerUsers[2], 'Lighting Installation', 'electricity', 'Installation of ceiling lights, chandeliers, and switches.', 220],
  ['demo-service-wiring', providerUsers[2], 'Electrical Inspection', 'electricity', 'Basic inspection and troubleshooting of household electrical issues.', 300],
  ['demo-service-paint-room', providerUsers[3], 'Room Painting', 'painting', 'Wall preparation and painting for one standard-sized room.', 850],
  ['demo-service-paint-touchup', providerUsers[3], 'Wall Touch-ups', 'painting', 'Small wall repairs and paint touch-ups.', 250],
  ['demo-service-leak', providerUsers[4], 'Pipe & Leak Repair', 'plumbing', 'Inspection and repair of common household pipe leaks.', 220],
  ['demo-service-heater', providerUsers[4], 'Water Heater Installation', 'plumbing', 'Installation and safety check for a household water heater.', 450],
];
for (const [id, p, title, category, description, price] of services) {
  batch.set(db.collection('services').doc(id), { providerId: p.uid, providerName: p.fullName, title, category, description, price, active: true, createdAt: now, updatedAt: now }, { merge: true });
}

const bookings = [
  { id: 'demo-booking-001', customer: customerUsers[0], provider: providerUsers[0], service: 'AC Deep Cleaning', price: 300, status: 'Completed', date: '2026-11-20', notes: 'Please check the cooling performance.' },
  { id: 'demo-booking-002', customer: customerUsers[1], provider: providerUsers[2], service: 'Lighting Installation', price: 220, status: 'Confirmed', date: '2026-12-10', notes: 'Install two ceiling lights in the living room.' },
  { id: 'demo-booking-003', customer: customerUsers[2], provider: providerUsers[4], service: 'Pipe & Leak Repair', price: 220, status: 'Pending', date: '2026-12-12', notes: 'There is a small leak under the kitchen sink.' },
  { id: 'demo-booking-004', customer: customerUsers[0], provider: providerUsers[3], service: 'Room Painting', price: 850, status: 'Completed', date: '2026-11-25', notes: 'Neutral color for the bedroom walls.' },
  { id: 'demo-booking-005', customer: customerUsers[1], provider: providerUsers[1], service: 'Deep Home Cleaning', price: 500, status: 'Cancelled', date: '2026-12-01', notes: 'Full apartment cleaning.' },
];
for (const b of bookings) {
  batch.set(db.collection('bookings').doc(b.id), { customerId: b.customer.uid, customerName: b.customer.fullName, customerPhone: b.customer.phone, providerId: b.provider.uid, providerName: b.provider.fullName, service: b.service, date: b.date, notes: b.notes, price: b.price, status: b.status, createdAt: now, updatedAt: now }, { merge: true });
}

const reviews = [
  { bookingId: 'demo-booking-001', customer: customerUsers[0], provider: providerUsers[0], rating: 5, comment: 'Very professional and punctual. The AC is cooling much better now.' },
  { bookingId: 'demo-booking-004', customer: customerUsers[0], provider: providerUsers[3], rating: 5, comment: 'Excellent finish and clean work. Highly recommended.' },
];
for (const r of reviews) {
  batch.set(db.collection('reviews').doc(r.bookingId), { bookingId: r.bookingId, customerId: r.customer.uid, customerName: r.customer.fullName, providerId: r.provider.uid, providerName: r.provider.fullName, rating: r.rating, comment: r.comment, createdAt: now }, { merge: true });
}

for (const c of customerUsers) {
  const ref = db.collection('notifications').doc(`demo-notification-${c.uid}`);
  batch.set(ref, { userId: c.uid, title: 'Welcome to Baitak', message: 'Explore home services and connect with trusted local professionals.', unread: true, createdAt: now });
}

await batch.commit();
console.log('\nBaitak demo data seeded successfully.');
console.log('Created/updated: 5 providers, 3 customers, 10 services, 5 bookings, 2 reviews, and 3 notifications.');
console.log('Demo password for all seeded accounts: BaitakDemo!2026');
console.log('Demo accounts:');
for (const p of providerUsers) console.log(`PROVIDER | ${p.email} | UID: ${p.uid}`);
for (const c of customerUsers) console.log(`CUSTOMER | ${c.email} | UID: ${c.uid}`);
console.log('\nChange demo passwords before sharing the deployed app.');

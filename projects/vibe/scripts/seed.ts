import { neon } from '@neondatabase/serverless'

// Load DATABASE_URL from env and fail clearly if missing
const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('Missing DATABASE_URL in environment. Please set it in .env.local')
  process.exit(1)
}

const sql = neon(DATABASE_URL)

async function main() {
  // create tables
  await sql`create table if not exists locations (id serial primary key, code varchar(8) unique not null, name text not null);`
  await sql`create table if not exists genders (id serial primary key, key varchar(16) unique not null);`
  await sql`create table if not exists interests (id varchar(64) primary key, name text not null);`
  await sql`create table if not exists languages (id serial primary key, code varchar(8) unique not null, name text not null);`

  // seed data (representative sample of Snapchat targeting facets)
  const locs = [
    { code: 'US', name: 'United States' },
    { code: 'CA', name: 'Canada' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'AU', name: 'Australia' }
  ]
  const gens = ['male', 'female', 'unknown']
  const ints = [
    { id: 'sports', name: 'Sports Fans' },
    { id: 'gaming', name: 'Gaming' },
    { id: 'beauty', name: 'Beauty & Fashion' },
    { id: 'tech', name: 'Tech & Gadgets' },
    { id: 'travel', name: 'Travel' }
  ]
  const langs = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' }
  ]

  // clear and insert
  await sql`delete from locations;`
  await sql`delete from genders;`
  await sql`delete from interests;`
  await sql`delete from languages;`

  for (const l of locs) {
    await sql`insert into locations (code, name) values (${l.code}, ${l.name}) on conflict (code) do nothing;`
  }
  for (const g of gens) {
    await sql`insert into genders (key) values (${g}) on conflict (key) do nothing;`
  }
  for (const i of ints) {
    await sql`insert into interests (id, name) values (${i.id}, ${i.name}) on conflict (id) do nothing;`
  }
  for (const l of langs) {
    await sql`insert into languages (code, name) values (${l.code}, ${l.name}) on conflict (code) do nothing;`
  }

  console.log('Seed complete')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

import { db } from '@/db'
import { regions, interests, demographics, devices } from '@/db/schema'

async function main() {
  await db.delete(regions)
  await db.delete(interests)
  await db.delete(demographics)
  await db.delete(devices)

  const regionData = ['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia']
  const interestData = ['Travel', 'Foodies', 'Gaming', 'Fitness', 'Beauty', 'Technology']
  const demographicData = ['18-24', '25-34', '35-44', '45-54', '55+']
  const deviceData = ['iOS', 'Android', 'Tablet', 'Mobile Web']

  await db.insert(regions).values(regionData.map((name) => ({ name })))
  await db.insert(interests).values(interestData.map((name) => ({ name })))
  await db.insert(demographics).values(demographicData.map((name) => ({ name })))
  await db.insert(devices).values(deviceData.map((name) => ({ name })))

  console.log('Seeded successfully')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

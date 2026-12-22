import 'dotenv/config'
import mongoose from 'mongoose'
import { Teacher } from '../models/Teacher.js'

const demoTeachers = [
  {
    name: 'Mrs. Priya Sharma',
    role: 'Pre-Primary Teacher',
    qualification: 'B.Ed.',
    experienceYears: 5,
    bio: 'Demonstration profile: creates a warm, playful space for early learners to build confidence, curiosity and foundational skills.',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Mr. Rahul Patil',
    role: 'Mathematics Teacher',
    qualification: 'B.Sc., B.Ed.',
    experienceYears: 7,
    bio: 'Demonstration profile: makes mathematical ideas approachable through clear explanations, problem-solving and practical examples.',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Mrs. Sneha Deshmukh',
    role: 'English Teacher',
    qualification: 'M.A. English, B.Ed.',
    experienceYears: 6,
    bio: 'Demonstration profile: encourages confident communication and a love of reading, writing and thoughtful discussion.',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Mr. Amit Joshi',
    role: 'Science Teacher',
    qualification: 'M.Sc., B.Ed.',
    experienceYears: 8,
    bio: 'Demonstration profile: brings scientific concepts to life by inviting learners to observe, ask questions and explore.',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85',
  },
  {
    name: 'Mrs. Neha Kulkarni',
    role: 'Social Studies Teacher',
    qualification: 'M.A., B.Ed.',
    experienceYears: 5,
    bio: 'Demonstration profile: connects history, geography and communities to help learners understand the wider world.',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85',
  },
]

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required to seed demonstration teacher profiles.')
  process.exitCode = 1
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    let added = 0
    let skipped = 0

    for (const profile of demoTeachers) {
      const existing = await Teacher.findOne({
        name: { $regex: `^${profile.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      }).select('_id').lean()

      if (existing) {
        skipped += 1
        continue
      }

      await Teacher.create({ ...profile, isDemo: true })
      added += 1
    }

    console.log(`Demonstration teachers added: ${added}; existing names left unchanged: ${skipped}.`)
  } catch {
    console.error('Demonstration teacher seeding failed due to a database error.')
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

import type { LucideIcon } from 'lucide-react'
import { BookOpen, Bus, FlaskConical, Heart, Monitor, Music2, Palette, ShieldCheck, Volleyball } from './components/icons'

export type SchoolClass = { _id?: string; name: string; ageRange?: string; description: string }

export const initialClasses: SchoolClass[] = [
  { name: 'Playgroup', ageRange: '2–3 years', description: 'A gentle first step into a world of discovery, friendship and play.' },
  { name: 'Nursery', ageRange: '3–4 years', description: 'Little learners build language, confidence and curiosity every day.' },
  { name: 'Junior KG', ageRange: '4–5 years', description: 'Hands-on experiences make early learning joyful and meaningful.' },
  { name: 'Senior KG', ageRange: '5–6 years', description: 'A caring foundation for confident, independent learners.' },
  { name: 'Primary School', ageRange: 'Grades 1–5', description: 'Strong foundations in literacy, numeracy and creative thinking.' },
  { name: 'Secondary School', ageRange: 'Grades 6–10', description: 'Purposeful learning that prepares students for what comes next.' },
]

export const reasons: { icon: LucideIcon; title: string; description: string; color: string }[] = [
  { icon: Heart, title: 'Care that feels personal', description: 'Every child is known, encouraged and celebrated for who they are.', color: 'peach' },
  { icon: BookOpen, title: 'Learning with purpose', description: 'A thoughtful curriculum builds skills, curiosity and a lifelong love of learning.', color: 'blue' },
  { icon: ShieldCheck, title: 'A safe place to grow', description: 'A welcoming, supportive environment helps children feel at home.', color: 'green' },
  { icon: Monitor, title: 'Ideas meet innovation', description: 'Technology and hands-on learning make the classroom come alive.', color: 'yellow' },
]

export const facilities: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: Monitor, title: 'Smart classrooms', description: 'Flexible spaces that bring lessons to life.' },
  { icon: FlaskConical, title: 'Learning labs', description: 'Room to experiment, explore and ask why.' },
  { icon: BookOpen, title: 'Library', description: 'A quiet corner for big imaginations.' },
  { icon: Volleyball, title: 'Playground', description: 'Fresh air, movement and teamwork.' },
  { icon: Bus, title: 'School transport', description: 'Transport arrangements for convenient school journeys.' },
  { icon: Palette, title: 'Creative studios', description: 'Spaces to make, move and express.' },
]

export const activities: { icon: LucideIcon; label: string }[] = [
  { icon: Volleyball, label: 'Sports & games' },
  { icon: Music2, label: 'Music & dance' },
  { icon: Palette, label: 'Art & making' },
  { icon: FlaskConical, label: 'Young explorers' },
]

export const photos = [
  { src: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=85', alt: 'Children smiling together outdoors', label: 'Little moments, big memories' },
  { src: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=85', alt: 'Students learning together in class', label: 'Learning side by side' },
  { src: 'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?auto=format&fit=crop&w=900&q=85', alt: 'Children playing together', label: 'Growing through play' },
  { src: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=900&q=85', alt: 'Student reading a book', label: 'A world inside every book' },
  { src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=85', alt: 'Young students in a classroom', label: 'Curious minds at work' },
  { src: 'https://images.unsplash.com/photo-1560785496-3c9d27877182?auto=format&fit=crop&w=900&q=85', alt: 'Children enjoying a school activity', label: 'Making room for joy' },
]

export const navItems = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: "Principal's message", to: '/principal' },
  { label: 'Academics', to: '/academics' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Our people', to: '/staff' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
]

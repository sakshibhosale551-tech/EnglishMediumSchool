import campusWalkway from '../assets/gallery/campus-walkway.jpg'
import campusGarden from '../assets/gallery/campus-garden.jpg'
import classroomLearning from '../assets/gallery/classroom-learning.jpg'
import scienceLab from '../assets/gallery/science-lab.jpg'
import libraryReading from '../assets/gallery/library-reading.jpg'
import libraryStudy from '../assets/gallery/library-study.jpg'
import creativeArt from '../assets/gallery/creative-art.jpg'
import playgroundActivities from '../assets/gallery/playground-activities.jpg'
import danceActivities from '../assets/gallery/dance-activities.jpg'
import basketballSports from '../assets/gallery/basketball-sports.jpg'
import footballSports from '../assets/gallery/football-sports.jpg'
import classroomCelebration from '../assets/gallery/classroom-celebration.jpg'
import stagePerformance from '../assets/gallery/stage-performance.jpg'

export const galleryCategories = ['All', 'Campus', 'Academics', 'Activities', 'Sports', 'Events'] as const
export type GalleryCategory = (typeof galleryCategories)[number]
export type GalleryPreviewPhoto = {
  id: string
  src: string
  alt: string
  title: string
  category: Exclude<GalleryCategory, 'All'>
  source: string
}

// Royalty-free Pexels photographs used as clearly labelled illustrative previews.
// Replace them with school-approved images through the existing gallery manager.
export const galleryPreviewPhotos: GalleryPreviewPhoto[] = [
  { id: 'campus-walkway', src: campusWalkway, alt: 'A tree-lined walkway between contemporary campus buildings', title: 'Paths across campus', category: 'Campus', source: 'https://www.pexels.com/photo/modern-campus-buildings-with-green-walkway-35564755/' },
  { id: 'campus-garden', src: campusGarden, alt: 'A red-brick academic building set among mature campus trees', title: 'A quiet corner beneath the trees', category: 'Campus', source: 'https://www.pexels.com/photo/red-building-on-a-school-campus-2305098/' },
  { id: 'classroom-learning', src: classroomLearning, alt: 'A teacher guiding children through a classroom lesson', title: 'Learning together', category: 'Academics', source: 'https://www.pexels.com/photo/students-and-teacher-in-a-classroom-8617771/' },
  { id: 'science-lab', src: scienceLab, alt: 'Young students exploring science with laboratory equipment', title: 'Questions in the laboratory', category: 'Academics', source: 'https://www.pexels.com/photo/students-experimenting-using-laboratory-equipment-inside-the-laboratory-8471975/' },
  { id: 'library-reading', src: libraryReading, alt: 'Students sharing books in a bright library', title: 'A story waiting to unfold', category: 'Academics', source: 'https://www.pexels.com/photo/students-reading-books-in-a-library-8926840/' },
  { id: 'library-study', src: libraryStudy, alt: 'Children reading together among library shelves', title: 'A shared reading hour', category: 'Academics', source: 'https://www.pexels.com/photo/students-reading-books-inside-the-library-8500625/' },
  { id: 'creative-art', src: creativeArt, alt: 'A child painting during a creative classroom activity', title: 'Made by hand', category: 'Activities', source: 'https://www.pexels.com/photo/children-during-an-art-class-at-school-7898625/' },
  { id: 'playground-activities', src: playgroundActivities, alt: 'Students enjoying a playground during a school break', title: 'Between lessons', category: 'Activities', source: 'https://www.pexels.com/photo/students-playing-in-the-playground-10646536/' },
  { id: 'dance-activities', src: danceActivities, alt: 'Children moving together in a lively classroom dance activity', title: 'Finding the rhythm', category: 'Activities', source: 'https://www.pexels.com/photo/children-dancing-8422096/' },
  { id: 'basketball-sports', src: basketballSports, alt: 'Students playing basketball together outdoors', title: 'Finding the open space', category: 'Sports', source: 'https://www.pexels.com/photo/a-group-of-students-playing-basketball-10643696/' },
  { id: 'football-sports', src: footballSports, alt: 'Children playing football on a school field', title: 'In the flow of the game', category: 'Sports', source: 'https://www.pexels.com/photo/children-having-fun-playing-soccer-8927022/' },
  { id: 'classroom-celebration', src: classroomCelebration, alt: 'Students and a teacher celebrating a shared classroom moment', title: 'Celebrating curious ideas', category: 'Events', source: 'https://www.pexels.com/photo/a-children-clapping-together-5212700/' },
  { id: 'stage-performance', src: stagePerformance, alt: 'A young performer sharing a joyful moment on stage', title: 'On stage, together', category: 'Events', source: 'https://www.pexels.com/photo/children-dancing-together-in-school-11873066/' },
]

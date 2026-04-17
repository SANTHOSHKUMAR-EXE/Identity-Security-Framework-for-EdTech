import fs from 'fs';

// Sample Coursera-style courses with real YouTube educational videos
const sampleCourses = [
  {
    id: '1',
    title: 'Introduction to Python Programming',
    description: 'Learn Python from scratch with hands-on examples and projects. Perfect for beginners!',
    teacherId: Date.now().toString(), // Will be updated to actual teacher
    teacherName: 'Dr. Sarah Johnson',
    category: 'Programming',
    level: 'Beginner',
    duration: '8 weeks',
    thumbnail: 'https://img.youtube.com/vi/kqtD5dpn9C8/maxresdefault.jpg',
    enrolledStudents: [],
    videos: [
      {
        id: 'v1',
        title: 'Python Tutorial - Introduction',
        url: 'https://www.youtube.com/watch?v=kqtD5dpn9C8',
        duration: '44:08',
        order: 1
      },
      {
        id: 'v2',
        title: 'Python Variables and Data Types',
        url: 'https://www.youtube.com/watch?v=Z1Yd7upQsXY',
        duration: '15:30',
        order: 2
      },
      {
        id: 'v3',
        title: 'Python Functions',
        url: 'https://www.youtube.com/watch?v=9Os0o3wzS_I',
        duration: '20:15',
        order: 3
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Web Development Bootcamp',
    description: 'Master HTML, CSS, JavaScript, and React. Build real-world projects and become a full-stack developer.',
    teacherId: Date.now().toString(),
    teacherName: 'Prof. Michael Chen',
    category: 'Web Development',
    level: 'Intermediate',
    duration: '12 weeks',
    thumbnail: 'https://img.youtube.com/vi/UB1O30fR-EE/maxresdefault.jpg',
    enrolledStudents: [],
    videos: [
      {
        id: 'v1',
        title: 'HTML Crash Course',
        url: 'https://www.youtube.com/watch?v=UB1O30fR-EE',
        duration: '1:00:41',
        order: 1
      },
      {
        id: 'v2',
        title: 'CSS Complete Guide',
        url: 'https://www.youtube.com/watch?v=1Rs2ND1ryYc',
        duration: '1:25:00',
        order: 2
      },
      {
        id: 'v3',
        title: 'JavaScript Fundamentals',
        url: 'https://www.youtube.com/watch?v=W6NZfCO5SIk',
        duration: '3:26:42',
        order: 3
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Data Science with Python',
    description: 'Learn data analysis, visualization, and machine learning with Python, Pandas, and Scikit-learn.',
    teacherId: Date.now().toString(),
    teacherName: 'Dr. Emily Rodriguez',
    category: 'Data Science',
    level: 'Advanced',
    duration: '10 weeks',
    thumbnail: 'https://img.youtube.com/vi/LHBE6Q9XlzI/maxresdefault.jpg',
    enrolledStudents: [],
    videos: [
      {
        id: 'v1',
        title: 'Data Science Tutorial',
        url: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI',
        duration: '12:19:41',
        order: 1
      },
      {
        id: 'v2',
        title: 'Pandas Tutorial',
        url: 'https://www.youtube.com/watch?v=vmEHCJofslg',
        duration: '1:00:27',
        order: 2
      },
      {
        id: 'v3',
        title: 'Machine Learning Basics',
        url: 'https://www.youtube.com/watch?v=7eh4d6sabA0',
        duration: '2:45:56',
        order: 3
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    title: 'Digital Marketing Masterclass',
    description: 'Learn SEO, social media marketing, content marketing, and analytics to grow your business online.',
    teacherId: Date.now().toString(),
    teacherName: 'Jessica Williams',
    category: 'Marketing',
    level: 'Beginner',
    duration: '6 weeks',
    thumbnail: 'https://img.youtube.com/vi/nU-IIXBWlS4/maxresdefault.jpg',
    enrolledStudents: [],
    videos: [
      {
        id: 'v1',
        title: 'Digital Marketing Course',
        url: 'https://www.youtube.com/watch?v=nU-IIXBWlS4',
        duration: '10:47:03',
        order: 1
      },
      {
        id: 'v2',
        title: 'SEO Tutorial',
        url: 'https://www.youtube.com/watch?v=SnxeXZpZkI0',
        duration: '1:30:15',
        order: 2
      },
      {
        id: 'v3',
        title: 'Social Media Marketing',
        url: 'https://www.youtube.com/watch?v=3tmd-ClpJxA',
        duration: '2:15:30',
        order: 3
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '5',
    title: 'UI/UX Design Fundamentals',
    description: 'Master user interface and user experience design principles. Learn Figma and create stunning designs.',
    teacherId: Date.now().toString(),
    teacherName: 'Alex Thompson',
    category: 'Design',
    level: 'Beginner',
    duration: '8 weeks',
    thumbnail: 'https://img.youtube.com/vi/c9Wg6Cb_YlU/maxresdefault.jpg',
    enrolledStudents: [],
    videos: [
      {
        id: 'v1',
        title: 'UI/UX Design Tutorial',
        url: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU',
        duration: '1:45:20',
        order: 1
      },
      {
        id: 'v2',
        title: 'Figma Complete Course',
        url: 'https://www.youtube.com/watch?v=FTFaQWZBqQ8',
        duration: '2:30:45',
        order: 2
      },
      {
        id: 'v3',
        title: 'Design Principles',
        url: 'https://www.youtube.com/watch?v=a5KYlHNKQB8',
        duration: '1:15:30',
        order: 3
      }
    ],
    createdAt: new Date().toISOString()
  }
];

// Read existing courses
let coursesData = [];
try {
  if (fs.existsSync('./server/data/courses.json')) {
    coursesData = JSON.parse(fs.readFileSync('./server/data/courses.json', 'utf8'));
    if (!Array.isArray(coursesData)) {
      coursesData = [];
    }
  }
} catch (error) {
  console.log('Creating new courses file...');
  coursesData = [];
}

// Add sample courses
coursesData = [...coursesData, ...sampleCourses];

// Save to file
fs.writeFileSync('./server/data/courses.json', JSON.stringify(coursesData, null, 2));

console.log('✅ Sample courses added successfully!');
console.log(`📚 Total courses: ${coursesData.length}`);
console.log('');
console.log('Sample courses:');
sampleCourses.forEach((course, index) => {
  console.log(`${index + 1}. ${course.title} - ${course.category} (${course.level})`);
  console.log(`   Teacher: ${course.teacherName}`);
  console.log(`   Videos: ${course.videos.length}`);
  console.log('');
});

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Tile,
  Tag,
  InlineNotification,
  Loading,
  Search,
  Select,
  SelectItem
} from '@carbon/react';
import { Play, Time, User } from '@carbon/icons-react';
import axios from 'axios';

function StudentCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchCourses();
    fetchEnrollments();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses');
      setCourses(response.data);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async () => {
    try {
      const response = await axios.get('/api/courses/my-enrollments');
      setEnrolledCourses(response.data.map(e => e.courseId));
    } catch (err) {
      console.error('Failed to load enrollments:', err);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await axios.post(`/api/courses/${courseId}/enroll`);
      setEnrolledCourses([...enrolledCourses, courseId]);
      alert('Successfully enrolled in course!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to enroll');
    }
  };

  const handleViewCourse = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(courses.map(c => c.category))];

  if (loading) return <Loading />;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Browse Courses</h1>
        <p style={{ color: '#c6c6c6' }}>Discover and enroll in courses to start learning</p>
      </div>

      {error && (
        <InlineNotification
          kind="error"
          title="Error"
          subtitle={error}
          style={{ marginBottom: '1rem' }}
        />
      )}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <Search
          placeholder="Search courses..."
          labelText="Search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1 }}
        />
        <Select
          id="category"
          labelText="Category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ minWidth: '200px' }}
        >
          <SelectItem value="all" text="All Categories" />
          {categories.map(cat => (
            <SelectItem key={cat} value={cat} text={cat} />
          ))}
        </Select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {filteredCourses.map(course => {
          const isEnrolled = enrolledCourses.includes(course.id);
          
          return (
            <Tile key={course.id} style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ 
                height: '200px', 
                backgroundImage: `url(${course.thumbnail})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  display: 'flex',
                  gap: '0.5rem'
                }}>
                  <Tag type={course.level === 'Beginner' ? 'green' : course.level === 'Intermediate' ? 'blue' : 'purple'}>
                    {course.level}
                  </Tag>
                  <Tag type="cyan">{course.category}</Tag>
                </div>
              </div>
              
              <div style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>{course.title}</h3>
                <p style={{ color: '#c6c6c6', marginBottom: '1rem', fontSize: '0.875rem', lineHeight: '1.5' }}>
                  {course.description}
                </p>
                
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.875rem', color: '#c6c6c6' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <User size={16} />
                    <span>{course.teacherName}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Time size={16} />
                    <span>{course.duration}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Play size={16} />
                    <span>{course.videos.length} videos</span>
                  </div>
                </div>

                {isEnrolled ? (
                  <Button
                    kind="primary"
                    size="md"
                    style={{ width: '100%' }}
                    onClick={() => handleViewCourse(course.id)}
                  >
                    Continue Learning
                  </Button>
                ) : (
                  <Button
                    kind="tertiary"
                    size="md"
                    style={{ width: '100%' }}
                    onClick={() => handleEnroll(course.id)}
                  >
                    Enroll Now
                  </Button>
                )}
              </div>
            </Tile>
          );
        })}
      </div>

      {filteredCourses.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#c6c6c6' }}>
          <p>No courses found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}

export default StudentCourses;

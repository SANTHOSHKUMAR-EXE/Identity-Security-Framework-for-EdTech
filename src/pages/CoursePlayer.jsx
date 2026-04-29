import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  InlineNotification,
  Loading,
  ProgressBar,
  Accordion,
  AccordionItem
} from '@carbon/react';
import { ArrowLeft, Play } from '@carbon/icons-react';
import api from '../services/api';

function CoursePlayer() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await api.get(`/courses/${courseId}`);
      setCourse(response.data);
      if (response.data.videos && response.data.videos.length > 0) {
        setCurrentVideo(response.data.videos[0]);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const getYouTubeEmbedUrl = (url) => {
    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const handleVideoSelect = (video) => {
    setCurrentVideo(video);
  };

  if (loading) return <Loading />;
  if (error) return <InlineNotification kind="error" title="Error" subtitle={error} />;
  if (!course) return <div>Course not found</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <Button
        kind="ghost"
        renderIcon={ArrowLeft}
        onClick={() => navigate('/courses')}
        style={{ marginBottom: '1rem' }}
      >
        Back to Courses
      </Button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
        {/* Video Player */}
        <div>
          <div style={{ 
            backgroundColor: '#262626', 
            borderRadius: '4px', 
            overflow: 'hidden',
            marginBottom: '1.5rem'
          }}>
            {currentVideo && (
              <iframe
                width="100%"
                height="500"
                src={getYouTubeEmbedUrl(currentVideo.url)}
                title={currentVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ display: 'block' }}
              />
            )}
          </div>

          <h2 style={{ marginBottom: '0.5rem' }}>{currentVideo?.title || course.title}</h2>
          <p style={{ color: '#c6c6c6', marginBottom: '1.5rem' }}>
            Duration: {currentVideo?.duration}
          </p>

          <Tabs>
            <TabList aria-label="Course tabs">
              <Tab>Overview</Tab>
              <Tab>About</Tab>
            </TabList>
            <TabPanels>
              <TabPanel>
                <div style={{ padding: '1.5rem 0' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Course Overview</h3>
                  <p style={{ color: '#c6c6c6', lineHeight: '1.6' }}>
                    {course.description}
                  </p>
                  <div style={{ marginTop: '1.5rem' }}>
                    <p><strong>Instructor:</strong> {course.teacherName}</p>
                    <p><strong>Level:</strong> {course.level}</p>
                    <p><strong>Duration:</strong> {course.duration}</p>
                    <p><strong>Category:</strong> {course.category}</p>
                  </div>
                </div>
              </TabPanel>
              <TabPanel>
                <div style={{ padding: '1.5rem 0' }}>
                  <h3 style={{ marginBottom: '1rem' }}>About This Course</h3>
                  <p style={{ color: '#c6c6c6', lineHeight: '1.6' }}>
                    {course.description}
                  </p>
                  <div style={{ marginTop: '1.5rem' }}>
                    <h4 style={{ marginBottom: '0.5rem' }}>What You'll Learn</h4>
                    <ul style={{ color: '#c6c6c6', lineHeight: '1.8' }}>
                      <li>Master the fundamentals</li>
                      <li>Build real-world projects</li>
                      <li>Learn industry best practices</li>
                      <li>Get hands-on experience</li>
                    </ul>
                  </div>
                </div>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </div>

        {/* Course Content Sidebar */}
        <div>
          <div style={{ 
            backgroundColor: '#262626', 
            borderRadius: '4px', 
            padding: '1.5rem',
            position: 'sticky',
            top: '2rem'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>Course Content</h3>
            <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginBottom: '1rem' }}>
              {course.videos.length} videos
            </p>

            <div style={{ marginBottom: '1.5rem' }}>
              <ProgressBar
                label="Course Progress"
                value={progress}
                max={100}
                size="sm"
              />
            </div>

            <Accordion>
              <AccordionItem title={`All Videos (${course.videos.length})`} open>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {course.videos.map((video, index) => (
                    <div
                      key={video.id}
                      onClick={() => handleVideoSelect(video)}
                      style={{
                        padding: '0.75rem',
                        backgroundColor: currentVideo?.id === video.id ? '#393939' : '#161616',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        border: currentVideo?.id === video.id ? '1px solid #0f62fe' : '1px solid transparent',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <Play size={16} />
                        <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                          {index + 1}. {video.title}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#8d8d8d', marginLeft: '1.5rem' }}>
                        {video.duration}
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CoursePlayer;

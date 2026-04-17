import { useState, useEffect } from 'react';
import {
  Button,
  DataTable,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  Modal,
  TextInput,
  TextArea,
  Select,
  SelectItem,
  InlineNotification,
  Stack,
  Tag,
  Accordion,
  AccordionItem
} from '@carbon/react';
import { Add, Edit, TrashCan, Video } from '@carbon/icons-react';
import axios from 'axios';

function TeacherCourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Programming',
    level: 'Beginner',
    duration: '',
    thumbnail: '',
    videos: []
  });
  const [videoForm, setVideoForm] = useState({ title: '', url: '', duration: '' });

  const headers = [
    { key: 'title', header: 'Course Title' },
    { key: 'category', header: 'Category' },
    { key: 'level', header: 'Level' },
    { key: 'videos', header: 'Videos' },
    { key: 'students', header: 'Students' },
    { key: 'actions', header: 'Actions' }
  ];

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses/my-courses');
      setCourses(response.data);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCourse(null);
    setFormData({
      title: '',
      description: '',
      category: 'Programming',
      level: 'Beginner',
      duration: '',
      thumbnail: '',
      videos: []
    });
    setModalOpen(true);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      duration: course.duration,
      thumbnail: course.thumbnail,
      videos: course.videos || []
    });
    setModalOpen(true);
  };

  const handleDelete = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      await axios.delete(`/api/courses/${courseId}`);
      setSuccess('Course deleted successfully');
      fetchCourses();
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const handleAddVideo = () => {
    if (!videoForm.title || !videoForm.url || !videoForm.duration) {
      alert('Please fill all video fields');
      return;
    }

    const newVideo = {
      id: `v${Date.now()}`,
      title: videoForm.title,
      url: videoForm.url,
      duration: videoForm.duration,
      order: formData.videos.length + 1
    };

    setFormData({
      ...formData,
      videos: [...formData.videos, newVideo]
    });

    setVideoForm({ title: '', url: '', duration: '' });
  };

  const handleRemoveVideo = (videoId) => {
    setFormData({
      ...formData,
      videos: formData.videos.filter(v => v.id !== videoId)
    });
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!formData.title || !formData.description || formData.videos.length === 0) {
      setError('Please fill all required fields and add at least one video');
      return;
    }

    try {
      if (editingCourse) {
        await axios.put(`/api/courses/${editingCourse.id}`, formData);
        setSuccess('Course updated successfully');
      } else {
        await axios.post('/api/courses', formData);
        setSuccess('Course created successfully');
      }
      setModalOpen(false);
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const rows = courses.map(course => ({
    id: course.id,
    title: course.title,
    category: <Tag type="cyan">{course.category}</Tag>,
    level: <Tag type={course.level === 'Beginner' ? 'green' : course.level === 'Intermediate' ? 'blue' : 'purple'}>
      {course.level}
    </Tag>,
    videos: `${course.videos?.length || 0} videos`,
    students: `${course.enrolledStudents?.length || 0} enrolled`,
    actions: (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button
          kind="ghost"
          size="sm"
          renderIcon={Edit}
          iconDescription="Edit"
          hasIconOnly
          onClick={() => handleEdit(course)}
        />
        <Button
          kind="danger--ghost"
          size="sm"
          renderIcon={TrashCan}
          iconDescription="Delete"
          hasIconOnly
          onClick={() => handleDelete(course.id)}
        />
      </div>
    )
  }));

  if (loading) {
    return <div style={{ padding: '2rem', color: 'white' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '2rem', minHeight: '100vh', backgroundColor: '#161616' }}>
      <Stack gap={6}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>My Courses</h2>
            <p style={{ color: '#c6c6c6', marginTop: '0.5rem' }}>
              Manage your courses and content
            </p>
          </div>
          <Button renderIcon={Add} onClick={handleCreate}>
            Create Course
          </Button>
        </div>

        {error && (
          <InlineNotification
            kind="error"
            title="Error"
            subtitle={error}
            onCloseButtonClick={() => setError('')}
          />
        )}

        {success && (
          <InlineNotification
            kind="success"
            title="Success"
            subtitle={success}
            onCloseButtonClick={() => setSuccess('')}
          />
        )}

        {courses.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            backgroundColor: '#262626', 
            borderRadius: '4px' 
          }}>
            <Video size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <h3 style={{ marginBottom: '0.5rem' }}>No courses yet</h3>
            <p style={{ color: '#c6c6c6', marginBottom: '1.5rem' }}>
              Create your first course to start teaching
            </p>
            <Button onClick={handleCreate}>Create Course</Button>
          </div>
        ) : (
          <DataTable rows={rows} headers={headers}>
            {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
              <TableContainer>
                <Table {...getTableProps()}>
                  <TableHead>
                    <TableRow>
                      {headers.map(header => (
                        <TableHeader {...getHeaderProps({ header })} key={header.key}>
                          {header.header}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map(row => (
                      <TableRow {...getRowProps({ row })} key={row.id}>
                        {row.cells.map(cell => (
                          <TableCell key={cell.id}>{cell.value}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DataTable>
        )}

        <Modal
          open={modalOpen}
          modalHeading={editingCourse ? 'Edit Course' : 'Create Course'}
          primaryButtonText={editingCourse ? 'Update' : 'Create'}
          secondaryButtonText="Cancel"
          onRequestClose={() => setModalOpen(false)}
          onRequestSubmit={handleSubmit}
          size="lg"
        >
          <Stack gap={5}>
            <TextInput
              id="title"
              labelText="Course Title *"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            <TextArea
              id="description"
              labelText="Description *"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Select
                id="category"
                labelText="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <SelectItem value="Programming" text="Programming" />
                <SelectItem value="Web Development" text="Web Development" />
                <SelectItem value="Data Science" text="Data Science" />
                <SelectItem value="Marketing" text="Marketing" />
                <SelectItem value="Design" text="Design" />
                <SelectItem value="Business" text="Business" />
              </Select>

              <Select
                id="level"
                labelText="Level"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              >
                <SelectItem value="Beginner" text="Beginner" />
                <SelectItem value="Intermediate" text="Intermediate" />
                <SelectItem value="Advanced" text="Advanced" />
              </Select>
            </div>

            <TextInput
              id="duration"
              labelText="Duration (e.g., 8 weeks)"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            />

            <TextInput
              id="thumbnail"
              labelText="Thumbnail URL"
              value={formData.thumbnail}
              onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
              placeholder="https://example.com/image.jpg"
            />

            <div style={{ 
              padding: '1.5rem', 
              backgroundColor: '#262626', 
              borderRadius: '4px',
              border: '1px solid #393939'
            }}>
              <h4 style={{ marginBottom: '1rem' }}>Course Videos *</h4>
              
              <Stack gap={4}>
                <TextInput
                  id="videoTitle"
                  labelText="Video Title"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  placeholder="Introduction to the course"
                />

                <TextInput
                  id="videoUrl"
                  labelText="YouTube URL"
                  value={videoForm.url}
                  onChange={(e) => setVideoForm({ ...videoForm, url: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                />

                <TextInput
                  id="videoDuration"
                  labelText="Duration"
                  value={videoForm.duration}
                  onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                  placeholder="15:30"
                />

                <Button
                  kind="tertiary"
                  size="sm"
                  onClick={handleAddVideo}
                  style={{ width: 'fit-content' }}
                >
                  Add Video
                </Button>
              </Stack>

              {formData.videos.length > 0 && (
                <div style={{ marginTop: '1.5rem' }}>
                  <h5 style={{ marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                    Added Videos ({formData.videos.length})
                  </h5>
                  <Stack gap={3}>
                    {formData.videos.map((video, index) => (
                      <div
                        key={video.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.75rem',
                          backgroundColor: '#161616',
                          borderRadius: '4px'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: '500', fontSize: '0.875rem' }}>
                            {index + 1}. {video.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#8d8d8d', marginTop: '0.25rem' }}>
                            {video.duration}
                          </div>
                        </div>
                        <Button
                          kind="danger--ghost"
                          size="sm"
                          renderIcon={TrashCan}
                          iconDescription="Remove"
                          hasIconOnly
                          onClick={() => handleRemoveVideo(video.id)}
                        />
                      </div>
                    ))}
                  </Stack>
                </div>
              )}
            </div>
          </Stack>
        </Modal>
      </Stack>
    </div>
  );
}

export default TeacherCourseManagement;

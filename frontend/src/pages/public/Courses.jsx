import { useState, useEffect } from 'react';
import { apiFetch } from '../../utils/api';
import CourseCard from '../../components/student/CourseCard';
import sampleCourses from '../../data/sampleCourses';
import { LoadingState } from '../../components/common/States.jsx';
import '../styles/public/Courses.css';

const Courses = () => {

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingSamples, setUsingSamples] = useState(false);

  // Fetch real courses from the backend; fall back to the sample catalogue
  // when the backend is unreachable or has no courses yet.
  useEffect(() => {
    apiFetch('/api/courses')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCourses(data);
        } else {
          setCourses(sampleCourses);
          setUsingSamples(true);
        }
      })
      .catch(err => {
        console.error('Error fetching courses:', err);
        setCourses(sampleCourses);
        setUsingSamples(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...new Set(courses.map(c => c.category).filter(Boolean))];

  const filtered = courses.filter(course => {
    const matchSearch = course.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'All' || course.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="courses-page">

      {/* Header */}
      <div className="courses-header">
        <h1>Explore Courses</h1>
        <p>Choose from our wide range of professional training programs</p>
      </div>

      {/* Search and Filter */}
      <div className="courses-toolbar">
        <input
          type="text"
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="courses-search"
        />
        <div className="courses-categories">
          {categories.map(cat => (
            <button
              key={cat}
              className={`cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {usingSamples && !loading && (
        <p className="courses-sample-note">Showing sample courses — live course data is not available right now.</p>
      )}

      {/* Loading state */}
      {loading && <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 1.5rem' }}><LoadingState label="Loading courses..." /></div>}

      {/* Courses Grid */}
      {!loading && (
        <div className="courses-grid">
          {filtered.length > 0 ? (
            filtered.map(course => (
              <CourseCard course={course} key={course.id} />
            ))
          ) : (
            <div className="no-courses">
              <p>No courses found. Try a different search!</p>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default Courses;
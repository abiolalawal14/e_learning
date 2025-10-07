/*
  # E-Learning Platform Schema

  1. New Tables
    - `courses`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `instructor` (text)
      - `duration` (text)
      - `level` (text)
      - `image_url` (text)
      - `created_at` (timestamptz)
    
    - `lessons`
      - `id` (uuid, primary key)
      - `course_id` (uuid, foreign key to courses)
      - `title` (text)
      - `content` (text)
      - `order_number` (integer)
      - `created_at` (timestamptz)
    
    - `user_progress`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `course_id` (uuid, foreign key to courses)
      - `completed` (boolean)
      - `completed_at` (timestamptz, nullable)
      - `created_at` (timestamptz)
      - Unique constraint on (user_id, course_id)

  2. Security
    - Enable RLS on all tables
    - Courses and lessons are publicly readable
    - User progress is only accessible by the authenticated user who owns it
    - Users can insert and update their own progress records

  3. Sample Data
    - Insert 3 sample courses with lessons
*/

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  instructor text NOT NULL,
  duration text NOT NULL,
  level text NOT NULL,
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create lessons table
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  order_number integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create user progress table
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Enable RLS
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- Courses policies (public read)
CREATE POLICY "Anyone can view courses"
  ON courses FOR SELECT
  USING (true);

-- Lessons policies (public read)
CREATE POLICY "Anyone can view lessons"
  ON lessons FOR SELECT
  USING (true);

-- User progress policies
CREATE POLICY "Users can view own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Insert sample courses
INSERT INTO courses (title, description, instructor, duration, level, image_url) VALUES
('Web Development Fundamentals', 'Learn the basics of HTML, CSS, and JavaScript to build modern websites from scratch.', 'Sarah Johnson', '6 weeks', 'Beginner', 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg'),
('React Mastery', 'Master React and build dynamic, interactive user interfaces with hooks, context, and best practices.', 'Michael Chen', '8 weeks', 'Intermediate', 'https://images.pexels.com/photos/11035471/pexels-photo-11035471.jpeg'),
('Database Design & SQL', 'Understand relational database concepts, normalization, and write efficient SQL queries.', 'Emily Rodriguez', '5 weeks', 'Intermediate', 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg')
ON CONFLICT DO NOTHING;

-- Insert sample lessons for Web Development Fundamentals
INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Introduction to HTML', 'Learn the structure of web pages using HTML tags and semantic elements.', 1
FROM courses WHERE title = 'Web Development Fundamentals'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Styling with CSS', 'Master CSS properties, selectors, and layout techniques including flexbox and grid.', 2
FROM courses WHERE title = 'Web Development Fundamentals'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'JavaScript Basics', 'Understand variables, functions, and DOM manipulation with JavaScript.', 3
FROM courses WHERE title = 'Web Development Fundamentals'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Building Your First Project', 'Apply what you learned to create a complete website from scratch.', 4
FROM courses WHERE title = 'Web Development Fundamentals'
ON CONFLICT DO NOTHING;

-- Insert sample lessons for React Mastery
INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'React Components', 'Create reusable components and understand the component lifecycle.', 1
FROM courses WHERE title = 'React Mastery'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'State Management with Hooks', 'Learn useState, useEffect, and other essential React hooks.', 2
FROM courses WHERE title = 'React Mastery'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Context API & Global State', 'Manage application-wide state with Context API and custom hooks.', 3
FROM courses WHERE title = 'React Mastery'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Advanced Patterns', 'Explore compound components, render props, and performance optimization.', 4
FROM courses WHERE title = 'React Mastery'
ON CONFLICT DO NOTHING;

-- Insert sample lessons for Database Design & SQL
INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Database Fundamentals', 'Understand databases, tables, relationships, and primary/foreign keys.', 1
FROM courses WHERE title = 'Database Design & SQL'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Writing SQL Queries', 'Master SELECT, INSERT, UPDATE, DELETE and filtering with WHERE clauses.', 2
FROM courses WHERE title = 'Database Design & SQL'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Joins and Relationships', 'Learn INNER JOIN, LEFT JOIN, and how to work with related data.', 3
FROM courses WHERE title = 'Database Design & SQL'
ON CONFLICT DO NOTHING;

INSERT INTO lessons (course_id, title, content, order_number)
SELECT id, 'Database Normalization', 'Design efficient database schemas using normalization principles.', 4
FROM courses WHERE title = 'Database Design & SQL'
ON CONFLICT DO NOTHING;
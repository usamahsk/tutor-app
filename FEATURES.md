# Features — Website and Application

No hours, no pricing. Just what each part does.

---

## 1. Website (public, no login)

### Global

- Header with logo, **Courses**, **About**, **FAQs**, **Contact**, **Log in**, and an **Enroll** button
- Footer with contact details, legal links, exam boards and social links
- Fully responsive: phone, tablet, desktop
- Fast loading, HTTPS, SEO metadata, sitemap, social preview images

### Home

- Hero with the main promise and a clear call to action
- Exam boards displayed (AQA, IGCSE, OCR, Edexcel, others)
- Featured courses pulled from the database
- How it works: choose a course → enroll → join classes → download notes
- Short "About us" block
- Testimonials
- FAQ preview
- Final call to action

### Courses

- Course catalogue with cards: title, subject, board, level, format, starting price
- Filters: exam board, subject, level, 1:1 or group
- Search
- Course detail page:
  - Overview and what the student will learn
  - Topics / syllabus
  - 1:1 or group format
  - 3-month and 6-month options
  - Weekly timetable
  - FAQs for that course
  - Enroll button
  - Related courses

### About us

- Brand story and teaching approach
- No teacher name or personal profile
- Why the method works
- Call to action

### FAQs

- Accordion layout
- Questions grouped by category: courses, classes, payments, technical
- Contact link at the end

### Contact

- Contact form (name, email, message)
- Direct email address
- Expected response time
- Optional WhatsApp link

### Legal

- Terms and conditions
- Privacy policy
- Refund and cancellation policy
- Cookie policy

### Course management (no deploy needed)

- Courses added, edited, published, unpublished or archived from the teacher area
- Changes appear on the website immediately
- Draft courses stay hidden
- Archived courses disappear from the catalogue, but enrolled students keep access
- Course images and descriptions editable
- Prices and 3/6-month options editable

---

## 2. Application (after login)

### Shared

- Register, log in, log out
- Email verification
- Forgot password / reset password
- Role-based access: teacher and student see different areas
- Responsive layout for phone, tablet and desktop
- Email notifications
- Account settings

---

### 2.1 Teacher area

#### Dashboard

- Today's sessions, sorted by time
- Next session and any session without a link
- Total students
- Active enrollments
- New enrollments
- Students running low on classes
- Enrollments expiring soon
- Basic statistics: enrollments, attendance, course popularity

#### Courses

- Create a course
- Choose format: **1:1** or **Group**
- Subject, exam board, level
- Title, short summary, full description
- Course image
- Group capacity
- 3-month option: price and number of classes
- 6-month option: price and number of classes
- Publish, unpublish or archive
- Edit any course at any time
- See enrolled students per course

#### Sessions

- Create a session for a course
- Date, start time and duration
- Session title / topic
- Link to a specific 1:1 student
- Add, edit, reschedule or cancel
- Mark a session as scheduled, live, completed or cancelled
- Session roster
- **1:1:** paste the Microsoft Teams join link
- **Group:** open YouTube Studio, go live, paste the **watch link**
- Teacher-only YouTube Studio link, never shown to students
- Optional recording link after the class
- Link validation: rejects Studio links and malformed URLs

#### Attendance

- Mark each student present or absent
- Attendance history per session
- Attendance history per student
- Classes taken and classes left update automatically

#### Students

- List of all students
- Search by name or email
- Student profile: contact details, enrolled courses, progress, attendance, payments
- Manually enroll a student
- See who has classes remaining and who is expiring
- Contact a student by email

#### Notes and materials

- Write notes or articles
- Attach PDFs, slides or worksheets
- Attach to a whole course or a single session
- Replace or delete a file
- Students download privately; files are not public links

#### Notifications

- New enrollment
- Payment received
- Upcoming session reminders
- Student with no classes left

#### Settings

- Teacher profile
- Password
- Notification preferences
- Course and session defaults

---

### 2.2 Student area

#### Dashboard

- Today's sessions, sorted by time
- 1:1 or group badge on each session
- **Join** button, active near the class start time
- Next class
- Enrolled courses with progress
- Classes taken and classes left
- New materials
- Browse more courses

#### My courses

- All enrolled courses
- Progress bar: classes taken / total
- Access start and expiry date
- Full session list with status:
  - Upcoming
  - Live now
  - Completed / attended
  - Missed
  - Cancelled
- Course materials

#### Session page

- Date, time, duration and format
- Join button (Teams for 1:1, watch link for group)
- Notes and articles for that session
- Download attachments
- Add to calendar
- Recording link, if the teacher added one

#### Materials

- All notes and articles from enrolled courses
- Download PDFs, slides and worksheets
- Private access: only enrolled students can open them

#### Enroll in more courses

- Browse the course catalogue
- View course details and 3/6-month options
- Enroll and pay online
- Access appears after payment is confirmed

#### Account

- Name and email
- Change password
- Payment receipts
- Notification preferences
- Delete account request

#### Notifications

- Enrollment confirmation and receipt
- Class reminder 24 hours before
- Class reminder 1 hour before
- New material uploaded
- Course expiring soon

---

## 3. Access rules

- The public website shows published courses only
- Students see only their own enrollments, sessions and materials
- Teachers see all students and all courses
- Join links are checked against enrollment before opening
- Materials are downloaded through a private, expiring link
- The YouTube Studio link is teacher-only; students receive the watch link
- Prices and course access are decided on the server, never in the browser

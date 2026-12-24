import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cert7';
const JWT_SECRET = process.env.JWT_SECRET || 'cert7_secret_key_123_qaz';

// Middleware
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// Connect to MongoDB
console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB successfully.'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
  });

// 1. User Schema & Model
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: '' },
  studyTime: { type: Map, of: Number, default: {} }, // Map of examId (or examName) -> total minutes studied
  achievedCerts: [{
    name: { type: String, required: true },
    date: { type: String, required: true },
    link: { type: String, default: '' },
    logoType: { type: String, default: 'preset' },
    logoValue: { type: String, default: 'aws' }
  }]
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

// 2. Exam Schema & Model (Updated with userId field)
const ExamSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null for guest exams
  name: { type: String, required: true },
  date: { type: String, required: true },
  startDate: { type: String, default: null },
  logoType: { type: String, default: 'preset' },
  logoValue: { type: String, default: 'aws' },
  pinned: { type: Boolean, default: false },
  notes: { type: String, default: '' },
  flashcards: [{
    question: { type: String, required: true },
    answer: { type: String, required: true }
  }],
  tasks: [{
    text: { type: String, required: true },
    completed: { type: Boolean, default: false }
  }]
}, { 
  timestamps: true,
  toJSON: {
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const Exam = mongoose.model('Exam', ExamSchema);

// 3. Auth Token Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      req.user = null;
      return next();
    }
    req.user = decoded;
    next();
  });
};

// Helper function to calculate achievements dynamically
const getAchievements = (userExams, studyTimeMap) => {
  const achievements = [];
  const certCount = userExams.length;
  
  // Total study minutes calculation
  let totalMinutes = 0;
  if (studyTimeMap) {
    for (const [_, mins] of studyTimeMap.entries()) {
      totalMinutes += mins;
    }
  }

  // 1. First Step Achievement
  if (certCount >= 1) {
    achievements.push({
      id: 'first_step',
      title: 'First Step',
      description: 'Created your first certification timer.',
      icon: 'Trophy',
      unlocked: true,
      color: '#6366f1'
    });
  }

  // 2. Study Focus Achievements
  if (totalMinutes >= 25) {
    achievements.push({
      id: 'focus_rookie',
      title: 'Focus Rookie',
      description: 'Logged 25+ minutes of focus time.',
      icon: 'Clock',
      unlocked: true,
      color: '#10b981'
    });
  }
  if (totalMinutes >= 250) {
    achievements.push({
      id: 'deep_work_master',
      title: 'Deep Work Master',
      description: 'Logged 4+ hours of focus study.',
      icon: 'Sparkles',
      unlocked: true,
      color: '#f59e0b'
    });
  }

  // 3. Syllabus goals achievements
  let completedTasks = 0;
  let hasCompletedAllTasksOnACert = false;
  userExams.forEach(exam => {
    if (exam.tasks && exam.tasks.length > 0) {
      const completed = exam.tasks.filter(t => t.completed).length;
      completedTasks += completed;
      if (completed === exam.tasks.length) {
        hasCompletedAllTasksOnACert = true;
      }
    }
  });

  if (completedTasks >= 3) {
    achievements.push({
      id: 'syllabus_crusher',
      title: 'Syllabus Crusher',
      description: 'Completed 3+ checklist study goals.',
      icon: 'BookOpen',
      unlocked: true,
      color: '#a855f7'
    });
  }
  if (hasCompletedAllTasksOnACert) {
    achievements.push({
      id: 'exam_ready',
      title: 'Exam Ready',
      description: 'Completed all goals on at least one exam.',
      icon: 'Check',
      unlocked: true,
      color: '#ef4444'
    });
  }

  return {
    achievements,
    totalMinutes,
    completedTasks,
    certCount
  };
};

// API AUTH ROUTES

// A. Sign Up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    const savedUser = await newUser.save();
    const token = jwt.sign({ id: savedUser._id, email: savedUser.email }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      token,
      user: {
        id: savedUser._id.toString(),
        name: savedUser.name,
        email: savedUser.email,
        avatar: savedUser.avatar,
        studyTime: savedUser.studyTime,
        achievedCerts: savedUser.achievedCerts || []
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// B. Sign In
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        studyTime: user.studyTime,
        achievedCerts: user.achievedCerts || []
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// C. Get Profile, Stats & Achievements
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const exams = await Exam.find({ userId: user._id });
    const stats = getAchievements(exams, user.studyTime);

    res.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        studyTime: user.studyTime,
        achievedCerts: user.achievedCerts || []
      },
      stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// D. Sync Guest Exams & Achieved Certifications to User Account
app.post('/api/auth/sync', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { localExams, localAchievedCerts } = req.body;
    
    // Sync Exams if provided
    if (localExams && Array.isArray(localExams)) {
      for (const exam of localExams) {
        // Create new exam document associated with this user
        const newExam = new Exam({
          userId: req.user.id,
          name: exam.name,
          date: exam.date,
          startDate: exam.startDate,
          logoType: exam.logoType || 'preset',
          logoValue: exam.logoValue || 'aws',
          pinned: exam.pinned || false,
          notes: exam.notes || '',
          flashcards: exam.flashcards || [],
          tasks: exam.tasks || []
        });
        await newExam.save();
      }

      // Ensure we don't have multiple pinned exams in the db
      const userExams = await Exam.find({ userId: req.user.id }).sort({ date: 1 });
      let foundPinned = false;
      for (const exam of userExams) {
        if (exam.pinned) {
          if (foundPinned) {
            exam.pinned = false;
            await exam.save();
          } else {
            foundPinned = true;
          }
        }
      }
      // If none are pinned, pin the first one
      if (!foundPinned && userExams.length > 0) {
        userExams[0].pinned = true;
        await userExams[0].save();
      }
    }

    // Sync Achieved Certifications if provided
    if (localAchievedCerts && Array.isArray(localAchievedCerts)) {
      const user = await User.findById(req.user.id);
      if (user) {
        if (!user.achievedCerts) {
          user.achievedCerts = [];
        }
        for (const cert of localAchievedCerts) {
          user.achievedCerts.push({
            name: cert.name,
            date: cert.date,
            link: cert.link || '',
            logoType: cert.logoType || 'preset',
            logoValue: cert.logoValue || 'aws'
          });
        }
        await user.save();
      }
    }

    const refreshedExams = await Exam.find({ userId: req.user.id }).sort({ pinned: -1, date: 1 });
    res.json(refreshedExams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// E. Log Focus Study Time
app.post('/api/auth/log-study-time', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { examName, minutes } = req.body;
    if (!examName || !minutes) {
      return res.status(400).json({ error: 'examName and minutes are required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const currentMinutes = user.studyTime.get(examName) || 0;
    user.studyTime.set(examName, currentMinutes + minutes);
    await user.save();

    const exams = await Exam.find({ userId: user._id });
    const stats = getAchievements(exams, user.studyTime);

    res.json({
      studyTime: user.studyTime,
      stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// F. Add Achieved Certification to User Profile
app.post('/api/auth/profile/certifications', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { name, date, link, logoType, logoValue } = req.body;
    if (!name || !date) {
      return res.status(400).json({ error: 'Name and date are required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.achievedCerts) {
      user.achievedCerts = [];
    }

    user.achievedCerts.push({ name, date, link, logoType, logoValue });
    await user.save();

    res.json(user.achievedCerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// G. Delete Achieved Certification from User Profile
app.delete('/api/auth/profile/certifications/:certId', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.achievedCerts = user.achievedCerts.filter(c => c._id.toString() !== req.params.certId);
    await user.save();

    res.json(user.achievedCerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// H. Update User Profile Avatar (Photo)
app.post('/api/auth/profile/avatar', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { avatar } = req.body;
    if (avatar === undefined) {
      return res.status(400).json({ error: 'Avatar data is required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.avatar = avatar;
    await user.save();

    res.json({
      success: true,
      avatar: user.avatar
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// EXAM CRUD ROUTES (Scoped by authenticated user, falls back to guest user if no auth token is sent)

// 1. Get Exams
app.get('/api/exams', authenticateToken, async (req, res) => {
  try {
    const query = req.user ? { userId: req.user.id } : { userId: null };
    const exams = await Exam.find(query).sort({ pinned: -1, date: 1 });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Create Exam
app.post('/api/exams', authenticateToken, async (req, res) => {
  try {
    const { name, date, startDate, logoType, logoValue, pinned, notes, flashcards, tasks } = req.body;
    const userId = req.user ? req.user.id : null;
    
    if (pinned) {
      await Exam.updateMany({ userId }, { pinned: false });
    }

    const newExam = new Exam({
      userId,
      name,
      date,
      startDate: startDate || null,
      logoType: logoType || 'preset',
      logoValue: logoValue || 'generic',
      pinned: pinned || false,
      notes: notes || '',
      flashcards: flashcards || [],
      tasks: tasks || []
    });

    const savedExam = await newExam.save();
    res.status(201).json(savedExam);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 3. Update Exam
app.put('/api/exams/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, date, startDate, logoType, logoValue, pinned, notes, flashcards, tasks } = req.body;
    const userId = req.user ? req.user.id : null;

    if (pinned) {
      await Exam.updateMany({ _id: { $ne: id }, userId }, { pinned: false });
    }

    // Verify ownership of the exam before updating
    const exam = await Exam.findOne({ _id: id, userId });
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found or unauthorized' });
    }

    const updatedExam = await Exam.findByIdAndUpdate(
      id,
      {
        name,
        date,
        startDate: startDate || null,
        logoType,
        logoValue,
        pinned,
        notes: notes !== undefined ? notes : exam.notes,
        flashcards: flashcards !== undefined ? flashcards : exam.flashcards,
        tasks
      },
      { new: true }
    );

    res.json(updatedExam);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Delete Exam
app.delete('/api/exams/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    const exam = await Exam.findOne({ _id: req.params.id, userId });
    
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found or unauthorized' });
    }

    await Exam.findByIdAndDelete(req.params.id);
    res.json({ message: 'Exam deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Cert7 Backend API server running on port ${PORT}`);
});

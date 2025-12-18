//Import required modules

//const dbFile = join(__dirname, 'db.json');
import express from 'express';
import cors from 'cors';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Setup for ES modules (needed for __dirname equivalent)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow cross-origin requests from frontend
app.use(express.json()); // Parse JSON request bodies

// Initialize lowdb database
const dbFile = join(__dirname, 'db.json');
//modified1%%%%
console.log('📂 Using DB file at:', dbFile);

const adapter = new JSONFile(dbFile);
const db = new Low(adapter, { tasks: [] });

await db.read();

if (!db.data) {
  db.data = { tasks: [] };
  await db.write();
}


// ============================================
// API ROUTES
// ============================================

// GET /tasks - Retrieve all tasks
app.get('/tasks', async (req, res) => {
  try {
    await db.read(); // Read latest data from file
    res.json(db.data.tasks); // Send tasks array as JSON
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// POST /tasks - Add a new task

    app.post('/tasks', async (req, res) => {
  try {
    await db.read(); // ✅ ADD THIS LINE

    const { title, description, priority } = req.body;

    // Validate input
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    // Create new task object
    const newTask = {
      id: Date.now().toString(),
      title,
      description,
      priority: priority || 'medium', // Default to medium if not provided
      completed: false,
      createdAt: new Date().toISOString()
    };

    // Add to database
    db.data.tasks.push(newTask);
    await db.write(); // Save to file

    res.status(201).json(newTask); // Return created task
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});


app.put('/tasks/:id', async (req, res) => {
  try {
    await db.read(); // ✅ ADD THIS LINE

    const { id } = req.params;
    // Find task by ID
    const task = db.data.tasks.find(t => t.id === id);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Toggle completed status
    task.completed = !task.completed;
    await db.write(); // Save changes

    res.json(task); // Return updated task
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});


  app.delete('/tasks/:id', async (req, res) => {
  try {
    await db.read(); // ✅ ADD THIS LINE

    const { id } = req.params;

    // Find task index
    const taskIndex = db.data.tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Remove task from array
    db.data.tasks.splice(taskIndex, 1);
    await db.write(); // Save changes

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📊 Database file: ${dbFile}`);
});
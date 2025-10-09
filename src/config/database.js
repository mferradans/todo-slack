import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB conectado correctamente');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error);
    process.exit(1);
  }
};

const subtaskSchema = new mongoose.Schema({
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
}, { _id: true });

const todoSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  creatorId: { type: String, required: true },
  assignedUsers: [{ type: String, index: true }],
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
  priority: { type: String, enum: ['alta', 'media', 'baja'], default: 'media' },
  category: { type: String, default: null },
  dueDate: { type: String, default: null },
  subtasks: [subtaskSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const categorySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Todo = mongoose.model('Todo', todoSchema);
export const Category = mongoose.model('Category', categorySchema);


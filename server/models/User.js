const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },

        resetPasswordToken: {
      type: String,
      default: undefined,
    },
    
    resetPasswordExpire: {
      type: Date,
      default: undefined,
    },
    role: {
      type: String,
      enum: ['citizen', 'officer', 'admin'],
      default: 'citizen',
    },
    phone: {
      type: String,
      default: '',
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    authority: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Authority',
      default: null,
    },
    designation: {
      type: String,
      default: '',
    },
    badgeId: {
      type: String,
      default: '',
    },
    avatar: {
      type: String,
      default: '',
    },
    city: {
      type: String,
      default: 'Greater Noida',
      trim: true,
    },
    onDuty: {
      type: Boolean,
      default: true,
    },
    preferences: {
      statusUpdates: { type: Boolean, default: true },
      officerComments: { type: Boolean, default: true },
      locationAccess: { type: Boolean, default: true },
      evidenceVisibility: {
        type: String,
        enum: ['officials', 'anonymized'],
        default: 'officials',
      },
      language: {
        type: String,
        enum: ['en', 'hi'],
        default: 'en',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Encrypt password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

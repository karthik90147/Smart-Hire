const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, 
      required: true, 
      trim: true,

    },
    email :{ type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

      password: { type: String,
        required: true,
        minlength: 8,
      },
      role: { type: String,
        enum: ['admin', 'recruiter', 'candidate'],
        default: 'candidate',
      },
      isActive: { type: Boolean,
        default: true,
      },

      // Profile details. The Profile page saves these through PUT /api/auth/me.
      phone: { type: String, trim: true, maxlength: 20 },
      headline: { type: String, trim: true, maxlength: 120 },
      skills: {
        type: [{ type: String, trim: true, maxlength: 40 }],
        validate: [(list) => list.length <= 30, 'You can list up to 30 skills'],
      },
      experienceYears: { type: Number, min: 0, max: 60 },
  },
  { timestamps: true }
);
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
module.exports = mongoose.model('User', userSchema);
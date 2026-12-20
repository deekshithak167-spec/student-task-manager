import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

export const hashPassword = (password) => bcrypt.hash(password, 12)

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 72,
      validate: {
        validator: (password) => Buffer.byteLength(password, 'utf8') <= 72,
        message: 'Password must not exceed 72 UTF-8 bytes.',
      },
      select: false,
    },
  },
  { timestamps: true },
)

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await hashPassword(this.password)
  }
})

const User = mongoose.model('User', userSchema)

export default User

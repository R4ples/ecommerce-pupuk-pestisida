const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../config/database');
const jwtConfig = require('../config/jwt');
const { sendSuccess, sendError } = require('../utils/response.util');

/**
 * Controller Autentikasi
 * Mengimplementasikan Use Case:
 * 1. Registrasi Akun (Akses publik tanpa login)
 * 2. Login (Dasar dari semua Use Case dengan relasi <<include>>)
 * 3. Lupa Password & Reset Password (Relasi <<extend>> ke Login)
 * 4. Mengelola Profil (Relasi <<include>> Login)
 */

// 1. Registrasi Akun (Pelanggan)
const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phoneNumber, groupName, address, city, province, postalCode } = req.body;

    if (!fullName || !email || !password) {
      return sendError(res, 400, 'Nama lengkap, email, dan kata sandi wajib diisi.');
    }

    if (password.length < 6) {
      return sendError(res, 400, 'Kata sandi minimal 6 karakter.');
    }

    // Periksa apakah email sudah digunakan
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return sendError(res, 409, 'Email sudah terdaftar. Silakan gunakan email lain atau gunakan fitur login.');
    }

    // Dapatkan role Pelanggan default
    let customerRole = await prisma.role.findUnique({
      where: { name: 'Pelanggan' },
    });

    if (!customerRole) {
      customerRole = await prisma.role.create({
        data: {
          name: 'Pelanggan',
          description: 'Aktor pembeli pupuk dan pestisida',
        },
      });
    }

    // Enkripsi kata sandi
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Buat data pengguna baru
    const newUser = await prisma.user.create({
      data: {
        roleId: customerRole.id,
        fullName,
        email: email.toLowerCase(),
        phoneNumber: phoneNumber || null,
        groupName: groupName ? String(groupName).trim() : 'Mitra Mandiri',
        passwordHash,
        address: address || null,
        city: city || null,
        province: province || null,
        postalCode: postalCode || null,
        isActive: true,
      },
      include: {
        role: true,
      },
    });

    return sendSuccess(
      res,
      201,
      'Registrasi akun berhasil. Anda sekarang dapat login menggunakan akun Anda.',
      {
        userId: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role.name,
      }
    );
  } catch (error) {
    next(error);
  }
};

// 2. Login (Otentikasi Utama)
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email dan kata sandi harus diisi.');
    }

    // Cari user beserta rolenya
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        role: true,
      },
    });

    if (!user) {
      return sendError(res, 401, 'Kredensial login tidak valid. Email atau kata sandi salah.');
    }

    if (!user.isActive) {
      return sendError(res, 403, 'Akun Anda sedang dinonaktifkan. Silakan hubungi admin cabang.');
    }

    // Verifikasi kata sandi
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 401, 'Kredensial login tidak valid. Email atau kata sandi salah.');
    }

    // Generate JWT Token
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role.name,
    };

    const token = jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    });

    return sendSuccess(res, 200, 'Login berhasil.', {
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        groupName: user.groupName,
        address: user.address,
        city: user.city,
        province: user.province,
        role: user.role.name,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 3. Lupa Password (<<extend>> Login)
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendError(res, 400, 'Email wajib diisi.');
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      // Keamanan: Jangan berikan bocoran apakah email terdaftar atau tidak
      return sendSuccess(
        res,
        200,
        'Jika email Anda terdaftar di sistem kami, token reset kata sandi telah dibuat dan dikirimkan.'
      );
    }

    // Generate Token Reset Unik (berlaku 1 jam)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt,
      },
    });

    // Pada lingkungan produksi, token ini dikirim melalui Email / SMS OTP.
    // Untuk tujuan integrasi & demo, kita kembalikan resetToken di respons.
    return sendSuccess(
      res,
      200,
      'Token pemulihan kata sandi berhasil dibuat (berlaku 60 menit).',
      {
        email: user.email,
        resetToken,
        expiresAt,
      }
    );
  } catch (error) {
    next(error);
  }
};

// 4. Reset Password dengan Token
const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return sendError(res, 400, 'Token reset dan kata sandi baru wajib disediakan.');
    }

    if (newPassword.length < 6) {
      return sendError(res, 400, 'Kata sandi baru minimal 6 karakter.');
    }

    // Validasi token pemulihan
    const resetRecord = await prisma.passwordReset.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetRecord || resetRecord.isUsed) {
      return sendError(res, 400, 'Token reset tidak valid atau telah kedaluwarsa.');
    }

    if (new Date() > new Date(resetRecord.expiresAt)) {
      return sendError(res, 400, 'Token reset sudah melewati batas waktu (kedaluwarsa). Silakan ajukan ulang.');
    }

    // Update kata sandi pengguna
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash },
      }),
      prisma.passwordReset.update({
        where: { id: resetRecord.id },
        data: { isUsed: true },
      }),
    ]);

    return sendSuccess(res, 200, 'Kata sandi berhasil diperbarui. Silakan login kembali dengan kata sandi baru.');
  } catch (error) {
    next(error);
  }
};

// 5. Mengelola Profil (<<include>> Login)
const getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        role: true,
      },
    });

    if (!user) {
      return sendError(res, 404, 'Profil pengguna tidak ditemukan.');
    }

    return sendSuccess(res, 200, 'Data profil berhasil diambil.', {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      address: user.address,
      city: user.city,
      province: user.province,
      postalCode: user.postalCode,
      role: user.role.name,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phoneNumber, address, city, province, postalCode } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName: fullName || undefined,
        phoneNumber: phoneNumber || undefined,
        address: address || undefined,
        city: city || undefined,
        province: province || undefined,
        postalCode: postalCode || undefined,
      },
      include: {
        role: true,
      },
    });

    return sendSuccess(res, 200, 'Profil berhasil diperbarui.', {
      id: updatedUser.id,
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      phoneNumber: updatedUser.phoneNumber,
      address: updatedUser.address,
      city: updatedUser.city,
      province: updatedUser.province,
      postalCode: updatedUser.postalCode,
      role: updatedUser.role.name,
    });
  } catch (error) {
    next(error);
  }
};

// Helper format user untuk API Manajemen Pengguna
const formatUserResponse = (u) => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  role: u.role?.name || 'Pelanggan',
  status: u.isActive ? 'AKTIF' : 'NONAKTIF',
  isActive: u.isActive,
  phoneNumber: u.phoneNumber || '',
  groupName: u.groupName || (u.role?.name === 'Pelanggan' ? 'Mitra Mandiri' : ''),
  address: u.address || '',
  city: u.city || '',
  province: u.province || '',
  postalCode: u.postalCode || '',
  createdAt: u.createdAt
    ? new Date(u.createdAt).toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '',
});

// 6. Daftar Seluruh Pengguna (Kepala Cabang & Admin Penjualan)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: 'desc' },
    });

    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    });

    return sendSuccess(
      res,
      200,
      'Daftar pengguna berhasil dimuat dari database.',
      users.map(formatUserResponse)
    );
  } catch (error) {
    next(error);
  }
};

// 7. Edit Kredensial, Identitas & Hak Akses Pengguna (Kepala Cabang)
const updateUserByBranchManager = async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return sendError(res, 400, 'ID pengguna tidak valid.');
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!existingUser) {
      return sendError(res, 404, 'Pengguna tidak ditemukan dalam database.');
    }

    const { fullName, role, status, isActive, phoneNumber, groupName, city, address, password } = req.body;
    const updateData = {};

    if (fullName !== undefined) {
      if (!String(fullName).trim()) {
        return sendError(res, 400, 'Nama lengkap pengguna tidak boleh kosong.');
      }
      updateData.fullName = String(fullName).trim();
    }

    if (role !== undefined) {
      const targetRole = await prisma.role.findUnique({
        where: { name: String(role).trim() },
      });
      if (!targetRole) {
        return sendError(res, 400, `Peran/Role "${role}" tidak ditemukan.`);
      }
      updateData.roleId = targetRole.id;
    }

    if (typeof isActive === 'boolean') {
      updateData.isActive = isActive;
    } else if (status !== undefined) {
      const normalized = String(status).toUpperCase().trim();
      updateData.isActive = !(normalized === 'NONAKTIF' || normalized === 'INACTIVE');
    }

    if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber ? String(phoneNumber).trim() : null;
    if (groupName !== undefined) updateData.groupName = groupName ? String(groupName).trim() : null;
    if (city !== undefined) updateData.city = city ? String(city).trim() : null;
    if (address !== undefined) updateData.address = address ? String(address).trim() : null;

    if (password && String(password).trim().length > 0) {
      if (String(password).trim().length < 6) {
        return sendError(res, 400, 'Kata sandi baru minimal 6 karakter.');
      }
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(String(password).trim(), salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: { role: true },
    });

    return sendSuccess(
      res,
      200,
      'Data akun, identitas, dan hak akses pengguna berhasil disimpan ke database.',
      formatUserResponse(updatedUser)
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  getAllUsers,
  updateUserByBranchManager,
};

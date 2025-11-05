# Mining Chatbot - AI Assistant for Mining Operations

Aplikasi web-based chatbot interaktif dengan Q&A terkait kondisi lapangan industri pertambangan dan rekomendasi dari AI.

## 🚀 Features

- ✅ **Real-time Chat** dengan AI menggunakan Socket.IO
- ✅ **User Authentication** dengan JWT
- ✅ **2 Role User**: Mine Planner & Shipping Planner
- ✅ **Conversation History** untuk setiap user
- ✅ **Dashboard Analytics** dengan visualisasi data
- ✅ **Mining Conditions Tracking** dari CSV data
- ✅ **Open-source AI Model** menggunakan Ollama (Llama 3.2)
- ✅ **Beautiful UI** dengan React dan Tailwind CSS

## 🛠️ Tech Stack

### Backend
- Node.js & Express
- PostgreSQL dengan Sequelize ORM
- Socket.IO untuk real-time communication
- Ollama untuk AI inference
- JWT untuk authentication

### Frontend
- React 18
- React Router v6
- Axios untuk API calls
- Socket.IO Client
- Tailwind CSS
- Recharts untuk data visualization
- Lucide React untuk icons

## 📋 Prerequisites

Sebelum memulai, pastikan Anda sudah menginstall:

1. **Node.js** (v16 atau lebih baru)
   - Download: https://nodejs.org/

2. **PostgreSQL** (v13 atau lebih baru)
   - Download: https://www.postgresql.org/download/

3. **Ollama** (untuk AI model)
   - Download: https://ollama.ai/download
   - Setelah install, jalankan: `ollama pull llama3.2:3b`

## 🔧 Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd chatbot
```

### 2. Setup Database

```bash
# Login ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE mining_chatbot;

# Exit
\q
```

### 3. Setup Backend

```bash
cd server

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Edit .env file dengan konfigurasi Anda
# Minimal yang perlu diubah:
# - DB_PASSWORD (sesuai password PostgreSQL Anda)
# - JWT_SECRET (ganti dengan random string)
```

**server/.env** example:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=mining_chatbot
DB_USER=postgres
DB_PASSWORD=your_password_here

JWT_SECRET=your_super_secret_jwt_key_here

OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
```

### 4. Initialize Database

```bash
# Masih di folder server
npm run init-db
```

Ini akan:
- Membuat semua tabel yang diperlukan
- Membuat 2 default users (mine_planner & shipping_planner)
- Membuat sample conversations

### 5. Load Mining Data (Optional)

```bash
npm run load-csv
```

Ini akan load data dari `server/data/mining_conditions.csv` ke database.

### 6. Setup Frontend

```bash
# Buka terminal baru
cd client

# Install dependencies
npm install

# Copy environment file (jika diperlukan)
# Frontend akan default ke http://localhost:5000
```

**client/.env** (optional):
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

## 🚀 Running the Application

### 1. Start Ollama (Terminal 1)

```bash
ollama serve
```

Biarkan terminal ini tetap terbuka.

### 2. Start Backend Server (Terminal 2)

```bash
cd server
npm run dev
```

Server akan berjalan di: http://localhost:5000

### 3. Start Frontend (Terminal 3)

```bash
cd client
npm start
```

Frontend akan berjalan di: http://localhost:3000

## 👤 Default Login Credentials

Setelah menjalankan `npm run init-db`, Anda bisa login dengan:

### Mine Planner
- **Username**: `mine_planner`
- **Password**: `password123`

### Shipping Planner
- **Username**: `shipping_planner`
- **Password**: `password123`

## 📁 Project Structure

```
chatbot/
├── server/                    # Backend
│   ├── src/
│   │   ├── config/           # Database config
│   │   ├── models/           # Sequelize models
│   │   ├── controllers/      # Business logic
│   │   ├── routes/           # API routes
│   │   ├── services/         # AI & CSV services
│   │   ├── middleware/       # Auth & validation
│   │   ├── scripts/          # Utility scripts
│   │   └── server.js         # Main server file
│   ├── data/                 # CSV data files
│   └── package.json
│
├── client/                    # Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── Chat/        # Chat components
│   │   │   ├── Dashboard/   # Dashboard components
│   │   │   └── Layout/      # Layout components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API & Socket services
│   │   ├── context/         # React Context
│   │   ├── App.jsx          # Main app
│   │   └── index.js         # Entry point
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile

### Chat
- `POST /api/chat/conversations` - Create new conversation
- `GET /api/chat/conversations` - Get all conversations
- `GET /api/chat/conversations/:id/messages` - Get messages
- `POST /api/chat/messages` - Send message
- `DELETE /api/chat/conversations/:id` - Delete conversation

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard stats
- `GET /api/analytics/mining` - Get mining stats
- `GET /api/analytics/messages` - Get message analytics
- `GET /api/analytics/production` - Get production trends

## 🎯 Usage

### 1. Login
- Buka http://localhost:3000
- Login dengan salah satu credentials di atas

### 2. Start Chatting
- Klik "New Conversation" untuk membuat percakapan baru
- Ketik pertanyaan tentang kondisi lapangan tambang
- AI akan memberikan rekomendasi berdasarkan role Anda

### 3. View Dashboard
- Klik menu "Dashboard" untuk melihat analytics
- Tab "Overview" - statistik chat Anda
- Tab "Mining Data" - data kondisi lapangan
- Tab "Analytics" - visualisasi production trends

## 🤖 AI Context

AI akan memberikan rekomendasi berdasarkan:
- **Role user** (Mine Planner atau Shipping Planner)
- **Conversation history** (10 pesan terakhir)
- **Recent mining data** (5 data terakhir dari CSV)

### Contoh Pertanyaan

**Mine Planner:**
- "Apa status equipment di Pit A?"
- "Bagaimana cara mengoptimalkan production rate?"
- "Apa rekomendasi safety protocol untuk cuaca hujan?"

**Shipping Planner:**
- "Bagaimana optimasi rute hauling?"
- "Kapan waktu terbaik untuk loading?"
- "Apa yang harus dilakukan saat ada degradasi di haul route?"

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Pastikan PostgreSQL berjalan
# Windows: Check Services
# Cek user dan password di .env
```

### Ollama Not Running
```bash
# Start Ollama service
ollama serve

# Verifikasi model tersedia
ollama list
```

### Port Already in Use
```bash
# Backend (5000)
# Ubah PORT di server/.env

# Frontend (3000)
# Akan otomatis menawarkan port lain
```

### Socket.IO Connection Failed
```bash
# Pastikan backend sudah running
# Check REACT_APP_SOCKET_URL di client/.env
# Clear browser cache
```

## 📝 Development

### Backend Development
```bash
cd server
npm run dev  # Menggunakan nodemon untuk auto-reload
```

### Frontend Development
```bash
cd client
npm start  # React development server dengan hot reload
```

### Database Reset
```bash
cd server
npm run init-db  # Akan drop dan recreate semua tables
```

## 🔒 Security Notes

⚠️ **Untuk Production:**

1. Ganti `JWT_SECRET` dengan random string yang kuat
2. Ganti default passwords
3. Enable HTTPS
4. Setup proper CORS policy
5. Add rate limiting
6. Enable database SSL
7. Setup proper logging

## 📦 Building for Production

### Backend
```bash
cd server
npm start  # Production mode
```

### Frontend
```bash
cd client
npm run build  # Creates optimized build
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

ISC

## 👨‍💻 Author

Mining Chatbot Development Team

## 📞 Support

Jika ada pertanyaan atau issue, silakan buat issue di repository ini.

---

**Happy Mining! ⛏️**


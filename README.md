# 💊 MediTrack

**Smart Medicine Reminder & Community Sharing Platform**

MediTrack helps individuals — especially elderly patients and their caregivers — stay on schedule with medications, avoid dangerous missed doses, and reduce medicine wastage by connecting unused, unexpired medicines with community members who need them.

---

## 📖 Table of Contents

- [Problem Statement](#-problem-statement)
- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Architecture Overview](#-architecture-overview)
- [Data Models](#-data-models)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Project Structure](#-project-structure)
- [Roadmap](#-roadmap)
- [Safety & Compliance](#️-safety--compliance)
- [Contributing](#-contributing)
- [Disclaimer](#-disclaimer)
- [License](#-license)

---

## 🩺 Problem Statement

Many people — especially the elderly — forget to take medicines on time, leading to missed doses and health risks. Meanwhile, unused medicines often expire unused at home, while others in the community urgently need the same medication. MediTrack bridges this gap through smart reminders and a safety-checked community sharing system.

---

## ✨ Features

- ⏰ **Smart Reminders** — Notifications linked to prescription schedules (frequency, dosage, timing)
- 📦 **Inventory Tracking** — Stock level and expiry date monitoring with low-stock/expiry alerts
- 🤝 **Community Sharing** — Donate or request unused, unexpired medicines nearby, with an admin verification step
- 📷 **QR Code Logging** — Scan medicine strips to auto-fill details instead of manual entry
- 👨‍⚕️ **Caregiver Dashboard** — Linked caregivers can monitor adherence and receive missed-dose alerts
- 💬 **In-app Chat** — Coordinate pickup/exchange safely between donor and requester
- ♿ **Accessibility First** — High-contrast mode, large fonts, and reduced-motion toggle for elderly users

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Web Frontend | React |
| Mobile Frontend | React Native |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Auth | JWT + OTP (phone/email) |
| Push Notifications | Firebase Cloud Messaging |
| SMS Fallback | Twilio |
| QR Generation/Scanning | `qrcode`, `expo-camera` / `react-qr-reader` |
| File Storage | S3-compatible bucket |
| Animation | Framer Motion (web), Reanimated + Lottie (mobile) |

---

## 🏗️ Architecture Overview

```
┌─────────────┐     ┌─────────────┐
│  React Web  │     │React Native │
│   Client    │     │   Client    │
└──────┬──────┘     └──────┬──────┘
       │                   │
       └────────┬──────────┘
                 │  REST API (JWT Auth)
        ┌────────▼─────────┐
        │  Node.js/Express  │
        │     Backend       │
        └────────┬──────────┘
                 │
       ┌─────────┼─────────┬────────────┐
       │         │         │            │
  ┌────▼───┐ ┌───▼───┐ ┌───▼────┐ ┌─────▼─────┐
  │Postgres│ │  FCM  │ │ Twilio │ │ S3 Storage│
  └────────┘ └───────┘ └────────┘ └───────────┘
```

---

## 🗄️ Data Models

```
User          → id, name, phone, email, role, linked_caregiver_ids[]
Medicine      → id, user_id, name, dosage, frequency, times[], stock_qty, expiry_date, photo_url, qr_code
DoseLog       → id, medicine_id, scheduled_time, status, timestamp
ShareListing  → id, medicine_id, donor_id, status, verification_checklist{}
ShareRequest  → id, listing_id, requester_id, status, chat_thread_id
Notification  → id, user_id, type, payload, sent_at, read_at
```

---

## ⚙️ Installation

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm or yarn
- Expo CLI (for mobile development)

### Backend Setup
```bash
git clone https://github.com/<your-username>/meditrack.git
cd meditrack/backend
npm install
cp .env.example .env   # fill in your environment variables
npm run migrate
npm run dev
```

### Web Frontend Setup
```bash
cd meditrack/web
npm install
npm run dev
```

### Mobile App Setup
```bash
cd meditrack/mobile
npm install
npx expo start
```

---

## 🔐 Environment Variables

Create a `.env` file in `/backend` with the following:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/meditrack
JWT_SECRET=your_jwt_secret
FIREBASE_API_KEY=your_firebase_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
S3_BUCKET_NAME=your_bucket_name
S3_ACCESS_KEY=your_access_key
S3_SECRET_KEY=your_secret_key
```

---

## 📁 Project Structure

```
meditrack/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── services/
│   └── package.json
├── web/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── styles/
│   └── package.json
├── mobile/
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   └── navigation/
│   └── package.json
└── README.md
```

---

## 🗺️ Roadmap

- [ ] Core reminder + inventory flow
- [ ] QR-based medicine logging
- [ ] Caregiver linking & adherence dashboard
- [ ] Community sharing hub with admin verification
- [ ] In-app chat for exchange coordination
- [ ] Multi-language support
- [ ] Pharmacy partnership integration

---

## 🛡️ Safety & Compliance

- Controlled/prescription-restricted substances are **blocked** from community listings
- All shared listings require **admin/moderator approval** before going live
- Mandatory safety checklist (sealed strip, visible expiry, photo proof) before any listing
- App **does not provide medical advice** — sharing is facilitation only

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## ⚠️ Disclaimer

MediTrack facilitates connections for medicine sharing but does **not** verify medicine authenticity, quality, or safety. Users exchange medicines at their own risk. Always consult a licensed pharmacist or doctor before using any shared medication.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

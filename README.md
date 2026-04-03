# 💎 Virtual Jewelry Try-On 

A lightweight AI-powered web application that allows users to upload their image and virtually try on jewelry directly in the browser 

---

## 🚀 Features

* Upload user image (JPG/PNG)
* Select jewelry from website products
* AI-based facial landmark detection
* Automatic jewelry positioning (earrings)
* Real-time rendering using Canvas
* Instant preview of try-on result
* Fully frontend (no server required)

---

## 🧠 How It Works

1. User selects a jewelry product
2. Clicks on **"Try On"**
3. Uploads an image
4. MediaPipe Face Mesh detects facial landmarks
5. Jewelry is positioned based on ear coordinates
6. Final result is displayed on screen

---

## 🏗️ Tech Stack

* **Frontend:** HTML / React / JavaScript
* **AI:** MediaPipe Face Mesh (JavaScript CDN)
* **Rendering:** HTML5 Canvas

---

## 📂 Project Structure

```
project/
│
├── index.html
├── style.css
├── script.js
│
├── assets/
│   └── jewelry/
│       ├── earring1.png
│       ├── earring2.png
│
└── README.md
```

---

## ⚙️ Setup & Run

```bash
# Clone repository
git clone https://github.com/your-username/virtual-jewelry-tryon

# Open project folder
cd virtual-jewelry-tryon

# Run locally
Open index.html in browser
```

---

## 🔥 Core Functionality

* Uses MediaPipe Face Mesh to detect facial landmarks
* Extracts ear positions for placing earrings
* Dynamically overlays selected jewelry image
* Adjusts size and position based on face

---

## ⚠️ Limitations

* Works best with:

  * Clear front-facing images
  * Good lighting
* May not be accurate if:

  * Hair covers ears
  * Face is highly tilted

---

## 🚀 Future Improvements

* Add necklace support
* Add drag & adjust feature
* Improve scaling and rotation
* Add real-time camera try-on
* Add backend for saving results

---

## 🎯 Use Case

* Jewelry e-commerce websites
* AI/Computer Vision projects
* Virtual shopping experience

---

## 📜 License

MIT License

---

⭐ If you like this project, give it a star!

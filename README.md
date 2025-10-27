📚 Book Stock: Your Local Bookstore Inventory Manager
Tired of manual spreadsheets? Book Stock is a simple, powerful mobile application designed specifically for independent bookstores and small retailers to efficiently manage their product inventory right on their device. It's built for speed, reliability, and local data control.

✨ Features at a Glance
Local-First Reliability: All inventory data is stored securely and locally on your device using a robust SQLite database. No internet required for daily operations!

Complete C.R.U.D. Control: Easily Create, Read, Update, and Delete book entries.

Native Camera Support: Capture product images instantly with your device's camera or select from your gallery.

Intuitive Grid View: Browse your stock quickly with a modern, two-column grid layout designed for efficiency.

Smart Inventory Status: Instantly see low stock warnings right on your dashboard.

Dark Mode Ready: Toggle between beautiful Light and Dark themes in the Settings screen for comfortable viewing any time of day.

📱 Get the App
Ready to take control of your stock? Download the latest Android release directly below:

➡️ Download the Latest Android APK 


https://appetize.io/app/b_kg2cku7z725abyjoljpo43ohpy

https://appetize.io/embed/b_kg2cku7z725abyjoljpo43ohpy


(Note: This application requires manual installation on Android devices as it is a local development build.)

🖼️ App Preview
Inventory Grid (Light Mode)	Add Product Form (Dark Mode)
🛠️ Built With
This application was built using modern cross-platform technologies:

Framework: React Native

Runtime: Expo

Language: TypeScript

Database: SQLite (expo-sqlite)

Native Features: expo-image-picker

⚙️ How to Develop Locally
If you're a developer and want to run or contribute to this project:

Clone the repository:

Bash
git clone (https://github.com/ukemeikot/Book-Stock.git)
cd book-stock-pro
Install dependencies:

Bash
npm install
Run the application:

Bash
npx expo start
Scan the QR code with the Expo Go app.

📝 Data Structure
The application's core data is stored in the products table:

Field	Type	Description
id	INTEGER	Unique identifier (Primary Key)
name	TEXT	Book Title
quantity	INTEGER	Stock quantity
price	REAL	Book price (in Naira - ₦)
imagePath	TEXT	Local file URI for the image
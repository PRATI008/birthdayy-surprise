ARJUN BHAIYA BIRTHDAY WEBSITE — SETUP GUIDE
==========================================

Is ZIP mein poora React + Vite project aur aapki di hui 3 photos shamil hain.

1) ZIP extract karein
- arjun-birthday.zip par right-click karein.
- Extract All select karein.
- Extract hua "arjun-birthday" folder VS Code mein open karein.

2) Node.js check karein
VS Code mein Terminal > New Terminal kholein aur likhein:
node -v
npm -v

Agar version show ho raha hai, setup ready hai. Agar command nahi chalti to Node.js install karna hoga.

3) Dependencies install karein
Terminal mein project folder ke andar ye command chalayein:
npm install

4) Website start karein
npm run dev

Terminal mein jo local URL aaye (usually http://localhost:5173), Ctrl+click karein ya browser mein open karein.

5) Website build/check karein
npm run build

Build complete hone par production files "dist" folder mein milengi.

PHOTOS BADALNA
- public/images/arjun1.jpg
- public/images/arjun2.jpg
- public/images/arjun3.jpg

Aap in files ko apni pasand ki photos se replace kar sakte hain, lekin naam same rakhein.

BIRTHDAY DATE
Website mein celebration date text filhaal 18 DECEMBER rakha gaya hai. Agar date alag ho, src/App.jsx mein:
18 DECEMBER · YOUR SPECIAL DAY
ko edit kar dein.

WHATSAPP PAR SHARE KARNA
Localhost link sirf aapke computer par chalega. Arjun Bhaiya ko WhatsApp par share karne ke liye website ko internet par deploy karna hoga.
Easy option: Vercel.
- https://vercel.com par account banayein.
- Project ko GitHub par push karein, phir Vercel mein "Add New Project" se import karein.
- Framework Vite detect ho jayega; Build Command: npm run build; Output Directory: dist.
- Deploy ke baad jo public URL mile, woh WhatsApp par bhej dein.

NOTE
- Sound button default OFF hai. Browser restrictions ke kaaran sound sirf user interaction ke baad hi chal sakta hai.
- Website mobile aur laptop responsive hai.
- Internet connection font load karne ke liye helpful hai; baaki website local bhi chalti hai.

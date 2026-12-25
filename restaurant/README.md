# Dasturxon — restoran boshqaruv tizimi

React + TypeScript + Tailwind CSS + Lucide + Recharts + React Router.

## Ishga tushirish
    npm install
    npm run dev       # http://localhost:5173
    npm run build     # dist/index.html — bitta faylli tayyor ilova

## Tuzilishi
    src/
      pages/        Dashboard, Orders, OrderEditor, Tables, MenuPage, Customers, Reports, Settings
      components/   layout/ (sidebar, navbar), ui/ (tugma, modal, karta), charts/, orders/
      store/        StoreContext — barcha CRUD amallari va localStorage
      data/         seed.ts — demo ma'lumotlar (60 kunlik tarix)
      i18n/         uz / ru / en matnlar
      lib/          statistika, formatlash, rasm kichraytirish

## Qoidalar
- Bekor qilingan buyurtmalar savdoga qo'shilmaydi.
- Faol buyurtmasi bor stol "Band"; yetkazilganda yoki bekor qilinganda bo'shaydi.
- Taom narxi buyurtma paytida saqlanadi: menyu o'zgarsa ham tarix o'zgarmaydi.
- Ma'lumotlar faqat shu brauzerda (localStorage) saqlanadi. Ko'p qurilmada ishlash
  va haqiqiy foydalanuvchi kirishi uchun backend kerak bo'ladi.

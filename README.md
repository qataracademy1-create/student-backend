# Student Backend

سيرفر صغير بـ Node.js + Express بيجيب بيانات من Google Sheets ويرجعها كـ JSON.

---

## تشغيل محلي

```bash
npm install
npm run dev
```

السيرفر هيشتغل على:
```
http://localhost:3000/students
http://localhost:3000/health
```

---

## نشر على Railway

1. اعمل Repo جديد على GitHub وارفع فيه الملفات.
2. ادخل Railway → New Project → Deploy from GitHub Repo.
3. اختار الـ repo وارفعه.
4. بعد الـ deploy هتلاقي رابط عام زي:
   ```
   https://student-backend-production.up.railway.app
   ```
5. جرب:
   - `/health` → للتأكد السيرفر شغال.
   - `/students` → يجيب بيانات الجدول.
   - `/students?code=1001_1&month=1` → فلترة حسب الكود والشهر.

---

## Environment Variables (اختياري)

- `SHEET_ID` : ID بتاع Google Sheet (لو عايز تغيره من غير تعديل الكود).
- `GID` : رقم الورقة داخل الشيت.

---

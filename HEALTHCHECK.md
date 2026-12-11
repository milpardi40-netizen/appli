# بررسی سریع سلامت اپ

اگر صفحه ناقص یا خالی بود، ترتیب بررسی:

1. **آدرس را ببینید**
   - `file:///...index.html` → خودکار به `preview.html` می‌رود. اگر نرفت، `preview.html` را باز کنید.
   - `localhost:4173` → سرور با `python3 serve.py` اجرا شود (نه `python3 -m http.server`، چون آن هدر nocache نمی‌فرستد).

2. **سه درخواست باید ۲۰۰ باشند** (سرور):
   ```
   /src/styles/tokens.css
   /src/styles/app.css
   /src/styles/ui.css      ← اگر این نبود، چیدمان به‌هم می‌ریزد
   /src/js/app.js
   ```

3. **کنسول مرورگر** (F12 → Console):
   - خطای `Failed to load module script` یا `CORS` → یعنی از `file://` باز شده؛ از `preview.html` استفاده کنید.
   - خطای `MIME type` → سرور اشتباه است؛ با `serve.py` اجرا کنید.

4. **پیام «اپ بارگذاری نشد»** روی صفحه = ماژول اجرا نشده؛ به `preview.html` بروید.

5. **بعد از هر تغییر در `src/`:** `python3 build.py` را اجرا کنید تا `preview.html` به‌روز شود.

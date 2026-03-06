# LezizYemek.com

Bu proje, frontend tarafında **React (Vite)** ve backend tarafında **Node.js, Express & MongoDB** kullanılarak geliştirilmiş bir web uygulamasıdır.

## Projeyi Kendi Bilgisayarınızda Çalıştırma

Projeyi ayağa kaldırmak için **Frontend** ve **Backend** sunucularını ayrı ayrı çalıştırmanız gerekmektedir. 

### 1. Gereksinimler
- Bilgisayarınızda [Node.js](https://nodejs.org/)'in kurulu olduğundan emin olun.
- Bir MongoDB veritabanı bağlantısına (URI) ihtiyacınız olacak.
- Claudinary (Resim yükleme işlemleri için) API bilgilerine ihtiyacınız olacak.

### 2. Backend Kurulumu ve Çalıştırılması
Backend sunucusu, veritabanı bağlantılarını ve API isteklerini yönetir.

1. Terminalde `Backend` klasörüne girin:
   ```bash
   cd Backend
   ```
2. Gerekli kütüphaneleri (paketleri) yükleyin:
   ```bash
   npm install
   ```
3. `Backend` klasörü içerisinde `.env` adında bir dosya oluşturun ve içine kendi veritabanı/API bilgilerinizi girin:
   ```env
   MONGO_URI=mongodb+srv://<kullanici_adiniz>:<sifreniz>@cluster0...
   JWT_SECRET=gizli_bir_anahtar_belirleyin
   CLAUDINARY_CLOUD_NAME=kendi_hesap_adiniz
   CLAUDINARY_API_KEY=kendi_api_keyiniz
   CLAUDINARY_API_SECRET=kendi_api_secretiniz
   ```
4. Sunucuyu başlatın:
   ```bash
   npm start
   ```
*(Başarılı olduğunda terminalde "Sunucu çalıştı" ve "MongoDB bağlandı" mesajlarını göreceksiniz.)*

### 3. Frontend Kurulumu ve Çalıştırılması
Frontend sunucusu, kullanıcı arayüzünü (arayüz) çalıştırır. Yeni bir terminal penceresi açın (Backend çalışmaya devam etmeli):

1. Terminalde `Frontend` klasörüne girin:
   ```bash
   cd Frontend
   ```
2. Gerekli kütüphaneleri (paketleri) yükleyin:
   ```bash
   npm install
   ```
3. React (Vite) projesini ayağa kaldırın:
   ```bash
   npm run dev
   ```
4. Terminalde çıkan `http://localhost:5173/` linkine tıklayarak projeyi tarayıcınızda görüntüleyebilirsiniz.

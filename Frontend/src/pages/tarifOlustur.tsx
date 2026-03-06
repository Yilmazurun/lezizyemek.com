import { createRecipe } from "@/lib/api";
import { useState } from "react";
import { CATEGORIES } from "@/constants/categories";

export default function TarifOlustur() {
  const [title, setTitle] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null); //başlangıçta null, ama ekleme dosya şeklinde olucak
  const [imagePreview, setImagePreview] = useState<string>("");
  const [porsiyon, setPorsiyon] = useState("");
  const [sure, setSure] = useState("");
  const [kategori, setKategori] = useState("");
  const [malzemeler, setMalzemeler] = useState([""]); //malzemeler ve steps çok adımlı olduğundan dizi şeklinde 
  const [steps, setSteps] = useState([""]);

  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; 
    if (file) {
      setImageFile(file); //kullanıcının seçtiği dosya, yukardaki useState ile güncelleniyor
      // Önizleme için URL oluştur
      const reader = new FileReader(); 
      reader.onloadend = () => { //dosyayı stringe çevirdikten sonra setImagePreview ile görseli güncelleniyor
        setImagePreview(reader.result as string); 
      };
      reader.readAsDataURL(file); //dosyayı stringe çevirir
    }
  };

  
  async function handleSubmit(e: any) {
    e.preventDefault(); 

    if (!imageFile) {
      alert("Lütfen bir görsel seçin!");
      return;
    }

    if (!kategori) {
      alert("Lütfen bir kategori seçin!");
      return;
    }

    // FormData kullanmamızın sebebi, normal array görsel kabul etmiyor. 
    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("title", title);
    formData.append("porsiyon", porsiyon);
    formData.append("sure", sure);
    formData.append("kategori", kategori);
    formData.append("malzemeler", JSON.stringify(malzemeler.filter(m => m.trim() !== "")));
    formData.append("steps", JSON.stringify(steps.filter(s => s.trim() !== "")));  

    const res = await createRecipe(formData) 

    if (res.ok) {
      alert("Tarif başarıyla oluşturuldu!");
      // Formu temizle
      setTitle("");
      setImageFile(null);
      setImagePreview("");
      setPorsiyon("");
      setSure("");
      setKategori("");
      setMalzemeler([""]);
      setSteps([""]);
    } else {
      const errorData = await res.json();
      alert(errorData.error || "Hata oluştu");
    }
  }

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 border rounded-xl shadow">
      <h1 className="text-3xl font-bold mb-6 text-center">Tarif Oluştur</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6"> 

        {/* Tarif Başlığı */}
        <div>
          <label className="font-medium">Başlık</label>
          <input
            className="w-full border p-2 rounded"
            placeholder="Örn: Mercimek Çorbası"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Görsel */}
        <div>
          <label className="font-medium">Görsel</label>
          <input
            type="file"
            accept="image/*"
            className="w-full border p-2 rounded"
            onChange={handleImageChange}
          />
          {imagePreview && (
            <div className="mt-4">
              <img
                src={imagePreview}
                alt="Önizleme"
                className="max-w-full h-auto max-h-64 rounded-lg border"
              />
            </div>
          )}
        </div>

        {/* Porsiyon - Süre */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-medium">Porsiyon</label>
            <input
              className="w-full border p-2 rounded"
              placeholder="4 kişilik"
              value={porsiyon}
              onChange={(e) => setPorsiyon(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="font-medium">Hazırlama Süresi</label>
            <input
              className="w-full border p-2 rounded"
              placeholder="20 dk"
              value={sure}
              onChange={(e) => setSure(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Kategori */}
        <div>
          <label className="font-medium">Kategori</label>
          <select
            className="w-full border p-2 rounded"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            required
          >
            <option value="">Kategori Seçin</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Malzemeler */}
        <div>
          <label className="font-medium">Malzemeler</label>

          {malzemeler.map((m, index) => (
            <input
              key={index}
              className="w-full border p-2 rounded mb-2"
              placeholder={`Malzeme ${index + 1}`}
              value={m}
              onChange={(e) => {
                const copy = [...malzemeler];
                copy[index] = e.target.value;
                setMalzemeler(copy);
              }}
            />
          ))}

          <button
            type="button"
            className="mt-1 px-3 py-1 rounded bg-green-600 text-white"
            onClick={() => setMalzemeler([...malzemeler, ""])}
          >
            + Malzeme Ekle
          </button>
        </div>

        {/* Adımlar */}
        <div>
          <label className="font-medium">Yapılış Adımları</label>

          {steps.map((s, index) => (
            <textarea
              key={index}
              className="w-full border p-2 rounded mb-2"
              placeholder={`Adım ${index + 1}`}
              value={s}
              onChange={(e) => {
                const copy = [...steps];
                copy[index] = e.target.value;
                setSteps(copy);
              }}
            />
          ))}

          <button
            type="button"
            className="mt-1 px-3 py-1 rounded bg-blue-600 text-white"
            onClick={() => setSteps([...steps, ""])}
          >
            + Adım Ekle
          </button>
        </div>

        <button
          type="submit" //buna basınca onSubmit çalışır
          className="w-full bg-orange-600 hover:bg-orange-500 text-white py-3 rounded text-lg font-semibold"
        >
          Tarifi Kaydet
        </button>
      </form>
    </div>
  );
}

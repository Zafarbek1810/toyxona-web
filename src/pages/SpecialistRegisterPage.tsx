import { useEffect, useState } from "react";
import { ApiClientError } from "../lib/api/client";
import { weddingApi } from "../lib/api/wedding";
import { DISTRICTS, REGIONS } from "../lib/wedding/catalog";
import { useCatalog } from "../context/CatalogContext";
import { useAppNavigate } from "../hooks/useAppNavigate";
import { paths } from "../routes/paths";
import StyledSelect from "../components/StyledSelect";

const fieldClass = "w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus:border-[#00A86B]";

function ImagePreview({ image, onRemove }: { image: File; onRemove: () => void }) {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(image);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  return (
    <li className="group relative aspect-square overflow-hidden rounded-xl bg-gray-100">
      <img src={src} alt={image.name} className="h-full w-full object-cover" />
      <button
        type="button"
        aria-label={`${image.name} rasmini olib tashlash`}
        onClick={onRemove}
        className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-white text-red-600 shadow transition-opacity hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600 [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7" />
        </svg>
      </button>
    </li>
  );
}

export default function SpecialistRegisterPage() {
  const navigate = useAppNavigate();
  const { categories } = useCatalog();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [district, setDistrict] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sentCode, setSentCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const districts = region ? DISTRICTS[region] || [] : [];

  const addImages = (files: File[]) => {
    if (!files.length) return;
    if (images.length + files.length > 10) {
      setError("Ko'pi bilan 10 ta rasm yuklash mumkin");
      return;
    }
    if (files.some((file) => !/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Har bir rasm JPG, PNG, WEBP yoki GIF formatida va 5 MB gacha bo'lsin");
      return;
    }
    setImages([...images, ...files]);
    setError("");
  };

  const requestCode = () => {
    if (!name.trim() || !category || !region || !district) {
      setError("Ism, yo'nalish, viloyat va tumanni tanlang");
      return;
    }
    if (phone.replace(/\D/g, "").length < 9) {
      setError("Telefon raqamini kiriting");
      return;
    }
    const next = String(Math.floor(1000 + Math.random() * 9000));
    setSentCode(next);
    setStep(2);
    setError("");
  };

  const finish = async () => {
    if (submitting) return;
    if (code !== sentCode) {
      setError("Tasdiqlash kodi noto'g'ri");
      return;
    }
    if (password.length < 8) {
      setError("Parol kamida 8 belgidan iborat bo'lsin");
      return;
    }
    if (password !== confirm) {
      setError("Parollar mos emas");
      return;
    }
    const parts = name.trim().split(/\s+/);
    const digits = phone.replace(/\D/g, "");
    const normalized = digits.startsWith("998") ? digits.slice(3) : digits.slice(-9);
    setSubmitting(true);
    setError("");
    try {
      const form = new FormData();
      const fields = {
        phone: normalized,
        password,
        firstName: parts[0],
        lastName: parts.slice(1).join(" ") || "Mutaxassis",
        role: "specialist",
        categoryId: category,
        city: region,
        district,
      };
      for (const [key, value] of Object.entries(fields)) form.append(key, value);
      for (const image of images) form.append("images", image);
      await weddingApi.registerSpecialist(form);
      setStep(3);
      setError("");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Ro'yxatdan o'tish amalga oshmadi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border p-6" style={{ borderColor: "var(--border)" }}>
        <h1 className="text-2xl font-black text-gray-900" style={{ fontFamily: "var(--font-sans)" }}>Mutaxassis bo&apos;lib ro&apos;yxatdan o&apos;ting</h1>
        <p className="text-sm text-gray-500 mt-2 mb-6">
          San&apos;atkor, boshlovchi, DJ, fotograf yoki sozanda — kabinet ochib, ishlaringizni joylang va bron oling.
        </p>
        {step === 1 && (
          <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); requestCode(); }}>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ism familiya" className={fieldClass} style={{ borderColor: "var(--border)" }} />
            <StyledSelect value={category} onChange={setCategory} className={fieldClass} style={{ borderColor: "var(--border)" }} aria-label="Yo‘nalish" options={[{ value: "", label: "Yo‘nalish" }, ...categories.map((item) => ({ value: item.id, label: `${item.icon || ""} ${item.name}` }))]} />
            <StyledSelect value={region} onChange={(value) => { setRegion(value); setDistrict(""); }} className={fieldClass} style={{ borderColor: "var(--border)" }} aria-label="Viloyat" options={[{ value: "", label: "Viloyat" }, ...REGIONS.map((item) => ({ value: item, label: item }))]} />
            <StyledSelect value={district} onChange={setDistrict} className={fieldClass} style={{ borderColor: "var(--border)" }} aria-label="Tuman" disabled={!region} options={[{ value: "", label: region ? "Tuman" : "Avval viloyatni tanlang" }, ...districts.map((item) => ({ value: item, label: item }))]} />
            <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Telefon raqam" className={fieldClass} style={{ borderColor: "var(--border)" }} />
            <div>
              <label htmlFor="specialist-images" className="block mb-1 text-sm font-semibold text-gray-700">Profil rasmlari (ixtiyoriy)</label>
              <input
                id="specialist-images"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                aria-describedby="specialist-images-help"
                className={fieldClass}
                style={{ borderColor: "var(--border)" }}
                onChange={(event) => {
                  addImages(Array.from(event.target.files || []));
                  event.target.value = "";
                }}
              />
              <p id="specialist-images-help" className="mt-1 text-xs text-gray-500">10 tagacha rasm. Har biri 5 MB gacha. Birinchi rasm asosiy rasm bo‘ladi.</p>
              {images.length > 0 && (
                <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {images.map((image, index) => (
                    <ImagePreview
                      key={index}
                      image={image}
                      onRemove={() => {
                        setImages((selected) => selected.filter((_, imageIndex) => imageIndex !== index));
                        setError("");
                      }}
                    />
                  ))}
                </ul>
              )}
            </div>
            <p className="text-xs text-gray-400">Shu raqamga bir martalik tasdiqlash kodi yuboriladi. Keyin parol o&apos;rnatasiz.</p>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="w-full rounded-xl bg-[#00A86B] text-white font-semibold py-3">Kodni olish</button>
          </form>
        )}
        {step === 2 && (
          <form autoComplete="off" className="space-y-3" onSubmit={(event) => { event.preventDefault(); finish(); }}>
            <p className="text-sm text-gray-600">Sinov kodi: <span className="font-mono font-bold text-[#008F5A]">{sentCode}</span>. SMS provayder ulanmaguncha kod shu yerda ko&apos;rinadi.</p>
            <input autoComplete="off" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Tasdiqlash kodi" className={fieldClass} style={{ borderColor: "var(--border)" }} />
            <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Parol" className={fieldClass} style={{ borderColor: "var(--border)" }} />
            <input type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} placeholder="Parolni tasdiqlang" className={fieldClass} style={{ borderColor: "var(--border)" }} />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#00A86B] text-white font-semibold py-3 disabled:opacity-50">
              {submitting ? "Saqlanmoqda…" : "Kabinetni ochish"}
            </button>
          </form>
        )}
        {step === 3 && (
          <div>
            <p className="font-semibold text-gray-900">Ariza qabul qilindi.</p>
            <p className="text-sm text-gray-500 mt-2">Telefon va parol bilan keyingi kirishlar ochiladi. Hozircha mutaxassis kabineti alohida panelda.</p>
            <button type="button" onClick={() => navigate(paths.specialists)} className="mt-5 rounded-xl bg-[#00A86B] text-white font-semibold px-5 py-2.5">
              Mutaxassislarga qaytish
            </button>
          </div>
        )}
        <p className="text-sm text-gray-500 mt-5">
          Hisobingiz bormi?{" "}
          <button type="button" onClick={() => navigate(paths.auth)} className="text-[#00A86B] font-semibold">Kirish</button>
        </p>
      </div>
    </div>
  );
}

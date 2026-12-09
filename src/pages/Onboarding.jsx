import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usersApi } from "@/api/users";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLang } from "@/lib/LangContext";
import { translations } from "@/lib/i18n";

const COPY = {
  fr: {
    title: "Faisons connaissance",
    subtitle: "Ces informations permettent à l'équipe Bayiri de vous recontacter. Vous décrirez votre projet juste après.",
    city: "Ville de résidence",
    whatsapp: "Recevoir aussi les notifications sur WhatsApp",
    submit: "Continuer",
    error: "Enregistrement impossible. Vérifiez votre connexion et réessayez.",
    required: "Prénom, nom et téléphone sont nécessaires pour vous recontacter.",
    other: "Autre",
  },
  en: {
    title: "Let's get acquainted",
    subtitle: "This lets the Bayiri team get back to you. You will describe your project right after.",
    city: "City of residence",
    whatsapp: "Also receive notifications on WhatsApp",
    submit: "Continue",
    error: "Could not save. Check your connection and try again.",
    required: "First name, last name and phone are needed to contact you.",
    other: "Other",
  },
};

const COUNTRIES = ["France", "Belgique", "Suisse", "Canada", "USA", "Allemagne", "Royaume-Uni", "Italie", "Espagne", "Côte d'Ivoire", "Sénégal", "Burkina Faso"];

export default function Onboarding() {
  const { lang } = useLang();
  const tx = translations[lang].onboarding;
  const c = COPY[lang] || COPY.fr;
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const nameParts = (user?.fullName || "").trim().split(/\s+/).filter(Boolean);
  const [form, setForm] = useState({
    first_name: nameParts[0] || "",
    last_name: nameParts.slice(1).join(" "),
    profession: user?.bio || "",
    phone: user?.phone || "",
    country_residence: user?.countryResidence || "",
    city: user?.city || "",
    whatsapp: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const finish = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.first_name.trim() || !form.last_name.trim() || !form.phone.trim()) return setError(c.required);
    setSaving(true);
    try {
      await usersApi.update(user.id, {
        fullName: `${form.first_name.trim()} ${form.last_name.trim()}`,
        phone: form.phone.trim(),
        countryResidence: form.country_residence || null,
        city: form.city.trim() || null,
        bio: form.profession.trim() || null,
        ...(form.whatsapp ? { notifWhatsapp: true, whatsappNumber: form.phone.trim() } : {}),
        onboardingComplete: true,
      });
      await refreshUser();
      navigate("/dashboard", { replace: true });
    } catch {
      setError(c.error);
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center px-4 py-10">
      <form onSubmit={finish} className="w-full max-w-lg space-y-8">
        <div className="text-center">
          <img
            src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png"
            alt="Bayiri Invest"
            className="h-12 object-contain mx-auto mb-6"
          />
          <h1 className="text-2xl md:text-3xl font-heading font-bold" style={{ textWrap: "balance" }}>{c.title}</h1>
          <p className="text-sm text-[#5A5A54] mt-2 max-w-md mx-auto">{c.subtitle}</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAEAE6] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><Label>{tx.first_name}</Label><Input className="mt-1" value={form.first_name} onChange={e => update("first_name", e.target.value)} placeholder={tx.first_name_placeholder} autoComplete="given-name" /></div>
            <div><Label>{tx.last_name}</Label><Input className="mt-1" value={form.last_name} onChange={e => update("last_name", e.target.value)} placeholder={tx.last_name_placeholder} autoComplete="family-name" /></div>
          </div>
          <div><Label>{tx.phone}</Label><Input className="mt-1" type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="+33 6 12 34 56 78" autoComplete="tel" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><Label>{tx.country_residence}</Label>
              <Select value={form.country_residence} onValueChange={v => update("country_residence", v)}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={tx.select} /></SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}
                  <SelectItem value="Autre">{c.other}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{c.city}</Label><Input className="mt-1" value={form.city} onChange={e => update("city", e.target.value)} placeholder="Paris" autoComplete="address-level2" /></div>
          </div>
          <div><Label>{tx.profession}</Label><Input className="mt-1" value={form.profession} onChange={e => update("profession", e.target.value)} placeholder={tx.profession_placeholder} /></div>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-1">
            <input type="checkbox" checked={form.whatsapp} onChange={e => update("whatsapp", e.target.checked)} />
            {c.whatsapp}
          </label>
        </div>

        {error && <p className="text-sm text-rose-700 text-center">{error}</p>}

        <Button type="submit" className="w-full h-11" disabled={saving}>{saving ? tx.saving : c.submit}</Button>
      </form>
    </div>
  );
}

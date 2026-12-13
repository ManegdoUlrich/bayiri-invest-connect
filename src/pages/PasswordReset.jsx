import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, MailCheck } from "lucide-react";
import { authApi } from "@/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LOGO = "https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png";

function Shell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link to="/"><img src={LOGO} alt="Bayiri Invest" className="h-10 object-contain mx-auto mb-6" /></Link>
          <h1 className="text-2xl font-heading font-bold" style={{ textWrap: "balance" }}>{title}</h1>
          {subtitle && <p className="text-sm text-[#5A5A54] mt-2">{subtitle}</p>}
        </div>
        <div className="bg-white rounded-2xl border border-[#EAEAE6] p-6">{children}</div>
        <Link to="/login" className="flex items-center justify-center gap-1.5 text-sm text-[#5A5A54] hover:text-[#0A0A0A]">
          <ArrowLeft className="w-4 h-4" /> Retour à la connexion
        </Link>
      </div>
    </div>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch {
      setError("Envoi impossible pour le moment. Vérifiez votre connexion et réessayez.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <Shell title="Vérifiez votre boîte mail">
        <div className="text-center space-y-3">
          <MailCheck className="w-10 h-10 mx-auto text-[#3A3A36]" />
          <p className="text-sm">
            Si un compte existe pour <strong>{email}</strong>, vous allez recevoir un lien pour choisir un nouveau mot de passe.
            Il est valable une heure.
          </p>
          <p className="text-xs text-[#5A5A54]">Rien reçu après quelques minutes ? Regardez dans les courriers indésirables, ou recommencez.</p>
          <Button variant="outline" className="mt-2" onClick={() => setSent(false)}>Renvoyer un lien</Button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title="Mot de passe oublié" subtitle="Indiquez l'adresse e-mail de votre compte. Nous vous envoyons un lien pour en choisir un nouveau.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input id="email" type="email" required autoFocus autoComplete="username" className="mt-1" value={email} onChange={e => setEmail(e.target.value)} placeholder="votre@email.com" />
        </div>
        {error && <p className="text-sm text-rose-700">{error}</p>}
        <Button type="submit" className="w-full h-11" disabled={loading}>{loading ? "Envoi…" : "Recevoir le lien"}</Button>
      </form>
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (pwd.length < 8) return setError("Au moins 8 caractères.");
    if (pwd !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setLoading(true);
    try {
      await authApi.resetPassword(token, pwd);
      setDone(true);
    } catch (err) {
      setError(err.message || "Ce lien n'est plus valable.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <Shell title="Lien incomplet">
        <p className="text-sm text-center">Ce lien ne contient pas de code de réinitialisation. <Link to="/forgot-password" className="underline">Faites une nouvelle demande</Link>.</p>
      </Shell>
    );
  }

  if (done) {
    return (
      <Shell title="Mot de passe modifié">
        <div className="text-center space-y-4">
          <p className="text-sm">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
          <Button className="w-full h-11" onClick={() => navigate("/login", { replace: true })}>Se connecter</Button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title="Nouveau mot de passe" subtitle="Choisissez un mot de passe d'au moins 8 caractères.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="pwd">Nouveau mot de passe</Label>
          <div className="relative mt-1">
            <Input id="pwd" type={show ? "text" : "password"} autoComplete="new-password" autoFocus value={pwd} onChange={e => setPwd(e.target.value)} className="pr-10" />
            <button type="button" onClick={() => setShow(v => !v)} aria-label={show ? "Masquer" : "Afficher"} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A6A64]">
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div>
          <Label htmlFor="confirm">Confirmation</Label>
          <Input id="confirm" type="password" autoComplete="new-password" className="mt-1" value={confirm} onChange={e => setConfirm(e.target.value)} />
        </div>
        {error && (
          <p className="text-sm text-rose-700">
            {error} {/expiré|servi/.test(error) && <Link to="/forgot-password" className="underline">Nouvelle demande</Link>}
          </p>
        )}
        <Button type="submit" className="w-full h-11" disabled={loading}>{loading ? "Enregistrement…" : "Enregistrer"}</Button>
      </form>
    </Shell>
  );
}

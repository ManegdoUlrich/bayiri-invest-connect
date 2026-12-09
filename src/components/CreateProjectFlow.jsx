import { useState } from "react";
import { projectsApi } from "@/api/projects";
import { useAuth } from "@/lib/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle, ArrowRight, ArrowLeft,
  CreditCard, Smartphone, Calendar, Zap,
  Building2, MapPin, TrendingUp, Shield, Truck, HelpCircle
} from "lucide-react";

const EUR_TO_XOF = 655.957;
const EUR_TO_USD = 1.08;

function toEur(amount, currency) {
  if (!amount) return 0;
  const n = parseFloat(amount);
  if (currency === "EUR") return n;
  if (currency === "XOF") return n / EUR_TO_XOF;
  if (currency === "USD") return n / EUR_TO_USD;
  return n;
}

function formatXOF(eur) {
  return Math.round(eur * EUR_TO_XOF).toLocaleString("fr-FR") + " FCFA";
}
function formatUSD(eur) {
  return (eur * EUR_TO_USD).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + " $";
}
function formatEUR(eur) {
  return eur.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + " €";
}

const PONCTUEL_TYPES = [
  { v: "terrain",        label: "Achat de terrain",           icon: MapPin },
  { v: "logistique",     label: "Logistique ponctuelle",      icon: Truck },
  { v: "representation", label: "Représentation ponctuelle",  icon: Shield },
  { v: "autre",          label: "Autre prestation ponctuelle",icon: HelpCircle },
];

const LONG_TERME_TYPES = [
  { v: "achat_immobilier", label: "Achat immobilier",          icon: MapPin },
  { v: "construction",     label: "Construction",              icon: Building2 },
  { v: "logistique",       label: "Logistique de long terme",  icon: Truck },
  { v: "commerce",         label: "Commerce",                  icon: TrendingUp },
  { v: "autre",            label: "Autre prestation de long terme", icon: HelpCircle },
];

const STEPS = ["Type de projet", "Détails", "Récapitulatif"];

export default function CreateProjectFlow({ open, onClose, onCreated }) {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    project_duration: "",
    type: "",
    subscription_type: "",
    payment_method: "",
    title: "",
    description: "",
    city: "",
    country: "Burkina Faso",
    budget: "",
    budget_currency: "EUR",
  });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const projectTypes = form.project_duration === "ponctuel" ? PONCTUEL_TYPES : LONG_TERME_TYPES;

  const canNext = () => {
    if (step === 0) return form.project_duration && form.type;
    if (step === 1) return form.title.trim().length > 2;
    return true;
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const budgetEur = form.budget ? toEur(form.budget, form.budget_currency) : undefined;
      await projectsApi.create({
        title: form.title,
        description: form.description,
        type: form.type,
        projectDuration: form.project_duration,
        city: form.city,
        country: form.country,
        budget: budgetEur ? Math.round(budgetEur) : undefined,
      });
      setDone(true);
      if (onCreated) onCreated();
    } catch (err) {
      setError(err.message || "Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setStep(0);
    setForm({ project_duration: "", type: "", subscription_type: "", payment_method: "", title: "", description: "", city: "", country: "Burkina Faso", budget: "", budget_currency: "EUR" });
    setDone(false);
    setError(null);
    onClose();
  };

  const budgetEur = toEur(form.budget, form.budget_currency);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {done ? (
          <div className="py-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-heading font-bold">Demande envoyée</h2>
              <p className="text-muted-foreground text-sm mt-1">Votre demande a bien été enregistrée.</p>
            </div>
            <ol className="bg-[#F7F6F2] rounded-xl p-4 text-left space-y-3 text-sm">
              {[
                ["Prise de contact", "Sous 48 h, l'équipe Bayiri vous propose un rendez-vous. Vous serez notifié."],
                ["Dossier de besoins", "Après l'échange, nous formalisons votre projet dans un dossier que vous pourrez consulter."],
                ["Suite du projet", "Selon votre projet : choix d'une entreprise partenaire, plans et devis, puis contrat."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-white border border-[#EAEAE6] text-xs font-semibold flex items-center justify-center shrink-0">{i + 1}</span>
                  <p><span className="font-medium text-foreground">{t}</span><br /><span className="text-muted-foreground">{d}</span></p>
                </li>
              ))}
            </ol>
            <Button onClick={handleClose} className="w-full mt-2">Retour au tableau de bord</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading">Nouvelle demande</DialogTitle>
              <div className="flex items-center gap-2 pt-3">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex-1 flex flex-col items-center gap-1">
                    <div className={`h-1.5 w-full rounded-full transition-all ${i <= step ? "bg-primary" : "bg-border"}`} />
                    <span className={`text-[10px] hidden sm:block ${i === step ? "text-primary font-medium" : "text-muted-foreground"}`}>{s}</span>
                  </div>
                ))}
              </div>
            </DialogHeader>

            <div className="py-2 space-y-5">

              {/* Step 0: Type */}
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <Label className="mb-3 block text-base font-semibold">Quelle est la durée de votre projet ?</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { v: "ponctuel",   label: "Prestation ponctuelle", icon: Zap,      desc: "Un besoin précis, une mission ciblée." },
                        { v: "long_terme", label: "Projet long terme",     icon: Calendar, desc: "Suivi continu sur plusieurs mois." },
                      ].map(opt => {
                        const Icon = opt.icon;
                        return (
                          <button
                            key={opt.v}
                            onClick={() => { update("project_duration", opt.v); update("type", ""); }}
                            className={`p-5 rounded-xl border-2 text-left transition-all ${form.project_duration === opt.v ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                          >
                            <Icon className="w-6 h-6 mb-2 text-primary" />
                            <p className="font-semibold text-sm">{opt.label}</p>
                            <p className="text-xs text-muted-foreground mt-1">{opt.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {form.project_duration && (
                    <div>
                      <Label className="mb-3 block text-base font-semibold">Type de projet</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {projectTypes.map(opt => {
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.v + opt.label}
                              onClick={() => update("type", opt.v)}
                              className={`p-4 rounded-xl border-2 text-left transition-all ${form.type === opt.v ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                            >
                              <Icon className="w-5 h-5 mb-1.5 text-primary" />
                              <p className="text-xs font-medium">{opt.label}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: Details */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label>Titre du projet *</Label>
                    <Input value={form.title} onChange={e => update("title", e.target.value)} placeholder="Ex: Construction villa Ouagadougou" className="mt-1" />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={form.description}
                      onChange={e => update("description", e.target.value)}
                      placeholder="Décrivez votre projet en détail : superficie, matériaux souhaités, contraintes particulières..."
                      rows={4}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Ville / Localité</Label>
                    <Input value={form.city} onChange={e => update("city", e.target.value)} placeholder="Ex: Ouagadougou" className="mt-1" />
                  </div>

                  {/* Budget multi-devises */}
                  <div>
                    <Label>Budget estimé</Label>
                    <div className="mt-1 flex gap-2">
                      <div className="flex rounded-lg border border-input overflow-hidden flex-1">
                        <input
                          type="number"
                          value={form.budget}
                          onChange={e => update("budget", e.target.value)}
                          placeholder="Ex: 25 000"
                          className="flex-1 px-3 py-2 text-sm bg-background outline-none min-w-0"
                        />
                        <div className="flex border-l border-input">
                          {["EUR", "XOF", "USD"].map(c => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => update("budget_currency", c)}
                              className={`px-3 py-2 text-xs font-semibold transition-colors ${form.budget_currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {form.budget && budgetEur > 0 && (
                      <div className="mt-2 flex gap-3 flex-wrap">
                        {form.budget_currency !== "EUR" && (
                          <span className="text-xs bg-muted px-2.5 py-1 rounded-full text-muted-foreground">
                            ≈ {formatEUR(budgetEur)}
                          </span>
                        )}
                        {form.budget_currency !== "XOF" && (
                          <span className="text-xs bg-muted px-2.5 py-1 rounded-full text-muted-foreground">
                            ≈ {formatXOF(budgetEur)}
                          </span>
                        )}
                        {form.budget_currency !== "USD" && (
                          <span className="text-xs bg-muted px-2.5 py-1 rounded-full text-muted-foreground">
                            ≈ {formatUSD(budgetEur)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Summary */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="bg-muted/30 rounded-xl p-5 space-y-3 text-sm">
                    {[
                      { label: "Projet",       value: form.title },
                      { label: "Type",         value: projectTypes.find(p => p.v === form.type)?.label },
                      { label: "Durée",        value: form.project_duration === "ponctuel" ? "Prestation ponctuelle" : "Long terme" },
                      { label: "Localisation", value: [form.city, form.country].filter(Boolean).join(", ") },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between">
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="font-medium text-right">{row.value || "Non précisé"}</span>
                      </div>
                    ))}

                    {form.budget && budgetEur > 0 && (
                      <div className="flex justify-between items-start">
                        <span className="text-muted-foreground">Budget estimé</span>
                        <div className="text-right space-y-0.5">
                          <p className="font-semibold">{formatEUR(budgetEur)}</p>
                          <p className="text-xs text-muted-foreground">{formatXOF(budgetEur)}</p>
                          <p className="text-xs text-muted-foreground">{formatUSD(budgetEur)}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {form.description && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Description</p>
                      <p className="text-sm">{form.description}</p>
                    </div>
                  )}

                  <div className="bg-[#F7F6F2] border border-[#EAEAE6] rounded-xl p-4 text-sm text-[#3A3A36]">
                    <strong>Prochaine étape :</strong> notre équipe vous contacte sous 48 h pour fixer un premier rendez-vous. La formule et le mode de paiement seront définis ensemble, au moment du contrat.
                  </div>

                  {error && (
                    <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
                  )}
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Précédent
              </Button>
              {step < STEPS.length - 1 ? (
                <Button onClick={() => setStep(s => s + 1)} disabled={!canNext()}>
                  Suivant <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={submit} disabled={saving}>
                  {saving ? "Envoi en cours..." : "Envoyer ma demande"}
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

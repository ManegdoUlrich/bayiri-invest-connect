import { useState } from 'react'
import { paymentsApi } from '@/api/payments'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { CreditCard, Smartphone, Loader2, AlertTriangle } from 'lucide-react'

const EUR_XOF = 655.957
const fcfa = (eur) => `${Math.round(Number(eur || 0) * EUR_XOF).toLocaleString('fr-FR')} FCFA`

export default function PaymentModal({ payment, open, onClose }) {
  const [stripeLoading, setStripeLoading] = useState(false)
  const [stripeError, setStripeError]     = useState(null)
  const [mmLoading, setMmLoading] = useState(false)
  const [mmError, setMmError]     = useState(null)

  if (!payment) return null

  const isSubscription =
    payment.subscriptionType === 'mensuel_engagement' ||
    payment.subscriptionType === 'mensuel_sans_engagement'

  const amountLabel = payment.amount
    ? `${payment.amount.toLocaleString('fr-FR')} €`
    : '—'

  // ---- Stripe ----
  async function handleStripeCheckout() {
    setStripeLoading(true)
    setStripeError(null)
    try {
      const successUrl = window.location.href.split('?')[0] + '?success=1'
      const cancelUrl  = window.location.href.split('?')[0] + '?cancel=1'
      const { url } = await paymentsApi.stripeCheckout(payment.id, successUrl, cancelUrl)
      window.location.href = url
    } catch (err) {
      setStripeError(
        err.status === 503
          ? 'Le paiement par carte n\'est pas encore disponible. Réglez par virement et signalez-le.'
          : (err.message || 'Une erreur est survenue.')
      )
      setStripeLoading(false)
    }
  }

  // ---- Mobile Money / carte via LigdiCash ----
  // Le client choisit son opérateur (Orange, Moov, Wave…) sur la page sécurisée de LigdiCash.
  async function handleLigdicash() {
    setMmLoading(true)
    setMmError(null)
    try {
      const r = await paymentsApi.ligdicashInit(payment.id)
      if (r.paymentUrl) {
        window.location.href = r.paymentUrl // même onglet : jamais dans une iframe
      } else {
        // Mode simulation (tests locaux) : page de résultat avec boutons de simulation
        window.location.href = `/paiement/resultat?ref=${encodeURIComponent(r.reference)}`
      }
    } catch (err) {
      setMmError(err.message || 'Une erreur est survenue.')
      setMmLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Payer</DialogTitle>
          <DialogDescription>
            {payment.description || 'Règlement Bayiri Invest'}
            {payment.amount && (
              <span className="block mt-1 text-lg font-semibold text-foreground">
                {amountLabel}
                {isSubscription && (
                  <span className="text-sm font-normal text-muted-foreground ml-1">/ mois</span>
                )}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="mobile_money" className="mt-2">
          <TabsList className="w-full">
            <TabsTrigger value="mobile_money" className="flex-1 gap-2">
              <Smartphone className="w-4 h-4" /> Mobile Money
            </TabsTrigger>
            <TabsTrigger value="carte" className="flex-1 gap-2">
              <CreditCard className="w-4 h-4" /> Carte (Europe)
            </TabsTrigger>
          </TabsList>

          {/* ---- Onglet Carte ---- */}
          <TabsContent value="carte" className="space-y-4 pt-4">
            {isSubscription && (
              <p className="text-sm text-muted-foreground bg-primary/5 rounded-lg p-3 border border-primary/20">
                Prélèvement mensuel automatique de {amountLabel} via Stripe Checkout.
              </p>
            )}

            {stripeError && (
              <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                {stripeError}
              </div>
            )}

            <Button
              className="w-full"
              onClick={handleStripeCheckout}
              disabled={stripeLoading}
            >
              {stripeLoading
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Redirection en cours…</>
                : `Payer par carte · ${amountLabel}`}
            </Button>
          </TabsContent>

          {/* ---- Onglet Mobile Money (LigdiCash) ---- */}
          <TabsContent value="mobile_money" className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground bg-muted/40 rounded-lg p-3 border border-border/60">
              Orange Money, Moov Money, Wave ou carte : vous choisissez sur la page sécurisée de LigdiCash.
              Montant prélevé : <b className="text-foreground">{fcfa(payment.amount)}</b>. Le paiement est confirmé automatiquement.
            </p>

            {mmError && (
              <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                {mmError}
              </div>
            )}

            <Button
              className="w-full"
              onClick={handleLigdicash}
              disabled={mmLoading}
            >
              {mmLoading
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Redirection en cours…</>
                : `Payer ${fcfa(payment.amount)}`}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

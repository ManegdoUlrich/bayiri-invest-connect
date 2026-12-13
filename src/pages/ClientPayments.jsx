import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Wallet } from 'lucide-react'
import { paymentsApi } from '@/api/payments'
import { useToast } from '@/components/ui/use-toast'
import PaymentModal from '@/components/PaymentModal'
import { PaymentRow } from '@/components/ProjectPaymentsPanel'

const eur = (n) => `${Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €`

export default function ClientPayments() {
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(null)

  const load = () => paymentsApi.list().then(setPayments).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  // Retour d'un paiement en ligne : il reste à vérifier par Bayiri
  useEffect(() => {
    if (searchParams.get('success') === '1' || searchParams.get('status') === 'success') {
      toast({ title: 'Paiement transmis', description: 'Bayiri vous confirmera la réception des fonds.' })
      setSearchParams({})
    }
  }, [searchParams, setSearchParams, toast])

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
  }

  const sum = (list) => list.reduce((s, p) => s + (p.amount || 0), 0)
  const toPay = payments.filter(p => ['a_payer', 'en_retard'].includes(p.status))
  const checking = payments.filter(p => p.status === 'en_attente_validation')
  const paid = payments.filter(p => p.status === 'a_jour')

  // Regroupement par projet, les demandes à régler d'abord
  const order = { en_retard: 0, a_payer: 1, en_attente_validation: 2, a_jour: 3 }
  const groups = Object.values(payments.reduce((acc, p) => {
    const key = p.project?.id || 'autre'
    ;(acc[key] ||= { project: p.project, items: [] }).items.push(p)
    return acc
  }, {})).map(g => ({ ...g, items: g.items.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9)) }))

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold">Mes paiements</h1>
        <p className="text-sm text-muted-foreground mt-1">Chaque demande vient de Bayiri. Une fois payée, signalez-la : elle est comptée dès que Bayiri confirme la réception.</p>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          ['À régler', sum(toPay), toPay.length],
          ['En vérification', sum(checking), checking.length],
          ['Reçu par Bayiri', sum(paid), paid.length],
        ].map(([label, total, n]) => (
          <div key={label} className="bg-card rounded-2xl border border-border/50 p-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-heading font-bold tabular-nums mt-1">{eur(total)}</dd>
            <dd className="text-xs text-muted-foreground">{n} demande{n > 1 ? 's' : ''}</dd>
          </div>
        ))}
      </dl>

      {payments.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <Wallet className="w-8 h-8 mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground mt-3">Aucune demande de paiement pour l'instant. Elles arrivent après la signature de votre contrat.</p>
        </div>
      )}

      {groups.map(g => (
        <section key={g.project?.id || 'autre'} className="space-y-3">
          {g.project
            ? <Link to={`/projects/${g.project.id}`} className="inline-flex items-center gap-1 font-heading font-semibold hover:underline">{g.project.title}<ArrowUpRight className="w-4 h-4" /></Link>
            : <h2 className="font-heading font-semibold">Autres paiements</h2>}
          <ul className="space-y-2">
            {g.items.map(p => <PaymentRow key={p.id} pay={p} isClient isAdmin={false} reload={load} onPayOnline={setPaying} />)}
          </ul>
        </section>
      ))}

      <PaymentModal payment={paying} open={!!paying} onClose={() => setPaying(null)} />
    </div>
  )
}

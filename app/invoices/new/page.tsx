import MissionForm from '@/components/MissionForm'

export default function NewMissionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Nouvelle mission</h1>
        <p className="text-slate-500 text-sm mt-0.5">Renseignez les informations de la mission à facturer</p>
      </div>
      <MissionForm />
    </div>
  )
}

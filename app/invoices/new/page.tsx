import MissionForm from '@/components/MissionForm'

export default function NewMissionPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Nouvelle mission</h1>
      <MissionForm />
    </div>
  )
}

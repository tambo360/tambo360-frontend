import BackToLoginTrap from '@/components/shared/dashboard/organization/configuration/BackToLoginTrap'
import Configuration from '@/components/shared/dashboard/organization/configuration/Configuration'

const Page = () => {
  return (
    <div className="flex w-full min-w-0 flex-col">
      <BackToLoginTrap />
      <Configuration />
    </div>
  )
}
export default Page

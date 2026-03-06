import { Check } from 'lucide-react'

interface Step {
  number: number
  title: string
  description: string
}

interface StepperSidebarProps {
  steps: Step[]
  currentStep: number
}

export function StepperSidebar({ steps, currentStep }: StepperSidebarProps) {

  return (
    <div className="w-80 border-r border-gray-200 bg-gray-50 p-8">
      <div className="mb-8">
        <h3 className="text-gray-900">Onboarding Steps</h3>
        <p className="text-gray-500">Complete all steps to finish registration</p>
      </div>

      <div className="space-y-6">
        {steps.map((step, index) => {
          const isCompleted = step.number < currentStep
          const isActive = step.number === currentStep

          return (
            <div key={step.number} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${isCompleted
                    ? 'bg-blue-600 text-white'
                    : isActive
                      ? 'border-2 border-blue-600 bg-white text-blue-600'
                      : 'border-2 border-gray-300 bg-white text-gray-400'
                    }`}
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : <span>{step.number}</span>}
                </div>
                {index < steps.length - 1 && (
                  <div className={`h-12 w-0.5 ${isCompleted ? 'bg-blue-600' : 'bg-gray-300'}`} />
                )}
              </div>
              <div className="flex-1 pb-2">
                <p
                  className={`${isActive ? 'text-blue-600' : isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}
                >
                  {step.title}
                </p>
                <p className="text-gray-500">{step.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

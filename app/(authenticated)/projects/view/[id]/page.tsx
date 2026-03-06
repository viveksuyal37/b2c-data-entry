'use client'
import ProjectView from '@/components/project-form/projectView'
import { useGetProjectByIdQuery } from '@/rtk/services/projectService'
import { useParams } from 'next/navigation'

const ProjectViewPage = () => {
    const params = useParams()
    const projectId = params.id as string
    const { data: project, isLoading, error } = useGetProjectByIdQuery(projectId)
    console.log('project', project)
    console.log('params', params)
    return (
        <ProjectView project={project} />
    )
}

export default ProjectViewPage
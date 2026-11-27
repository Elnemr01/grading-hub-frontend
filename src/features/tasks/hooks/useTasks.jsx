import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAllTasks } from '../services/services'
import { TASKS_PAGE_SIZE } from '../constants/taskSchemas'

const useTasks = (page = 1, limit = TASKS_PAGE_SIZE) => {
    const { data, isPending, isError, error, refetch, isPlaceholderData } = useQuery({
        queryKey: ['tasks', { page, limit }],
        queryFn: () => getAllTasks({ page, limit }),
        placeholderData: keepPreviousData,
    })

    const tasks = data?.data?.data ?? []

    return {
        tasks,
        hasNext: tasks.length === limit,
        isPending,
        isError,
        error,
        refetch,
        isPlaceholderData,
    }
}

export default useTasks

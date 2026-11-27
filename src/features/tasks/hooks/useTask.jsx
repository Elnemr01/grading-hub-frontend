import { useQuery } from '@tanstack/react-query'
import { getTaskById } from '../services/services'

const useTask = (id) => {
    const { data, isPending, isError, error, refetch } = useQuery({
        queryKey: ['task', id],
        queryFn: () => getTaskById(id),
        enabled: Boolean(id),
    })

    return {
        task: data?.data?.data ?? null,
        isPending,
        isError,
        error,
        refetch,
    }
}

export default useTask

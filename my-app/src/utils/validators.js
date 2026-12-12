export const validateActivityDraft = (draft) => {

    const errors = {}

    if (draft.title.trim() === '') {
        
        errors.title = 'Title is required.'

    }

    const duration = Number(draft.duration)
    if (draft.duration === '' || !Number.isFinite(duration) || duration < 0) {

        errors.duration = 'Enter the duration in minutes (0 or more).'

    }

    const cost = Number(draft.cost)
    if (draft.cost === '' || !Number.isFinite(cost) || cost < 0) {

        errors.cost = 'Enter a cost of 0 or more.'
        
    }

    return errors

}
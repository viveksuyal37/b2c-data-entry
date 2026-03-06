const removeEmptyFields = <T extends Record<string, any>>(obj: T) => {
    return Object.fromEntries(
        Object.entries(obj).filter(
            ([, v]) => v !== '' && v !== undefined && v !== null
        )
    );
};

export default removeEmptyFields;
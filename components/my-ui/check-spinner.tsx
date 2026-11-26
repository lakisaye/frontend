
interface EtatCheckSpinner {
    isLoding: Boolean,
    value?: Boolean | null
}

export default function CheckSpinner({ isLoding, value = null }: EtatCheckSpinner) {
    return <>
        {value !== null && (
            { isLoding?(): () }
        )}
    </>;
}
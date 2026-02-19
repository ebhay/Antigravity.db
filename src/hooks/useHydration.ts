import { useState, useEffect } from 'react';
import { useSchemaStore } from '@/store/useSchemaStore';

export function useHydration() {
    const [hydrated, setHydrated] = useState(false);
    const _hasHydrated = useSchemaStore((state) => state._hasHydrated);

    useEffect(() => {
        setHydrated(_hasHydrated);
    }, [_hasHydrated]);

    return hydrated;
}

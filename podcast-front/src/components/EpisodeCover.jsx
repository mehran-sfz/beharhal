import { useState } from 'react';
import { FaHeadphones } from 'react-icons/fa';

export default function EpisodeCover({ src, className = '', lazy = true }) {
    const [failedSource, setFailedSource] = useState(null);

    if (src && src !== failedSource) {
        return <img src={src} alt="" className={className} loading={lazy ? 'lazy' : undefined}
            decoding="async" onError={() => setFailedSource(src)} />;
    }

    return <span aria-hidden="true" className={`${className} grid place-items-center bg-noir-surface text-noir-tea/55`}>
        <FaHeadphones className="text-[clamp(0.9rem,3vw,2rem)]" />
    </span>;
}

export const D12Icon = ({size = 100, fill = '#1abc9c', children}) => {
    const r = 40;
    const cx = 50;
    const cy = 50;
    const points = Array.from({length: 12}).map((_, i) => {
        const angle = (Math.PI * 2 * i) / 12 - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width={size} height={size} viewBox="0 0 100 100">
            <polygon points={points} fill={fill}/>
            <g dominantBaseline="middle" textAnchor="middle"
               transform="translate(0, 2)">{children}</g>
        </svg>
    );
};
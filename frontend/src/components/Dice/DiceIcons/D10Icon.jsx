export const D10Icon = ({size = 100, fill = '#9b59b6', children}) => {
    const r = 40;
    const cx = 50;
    const cy = 55; // slightly up to create room for number
    const points = Array.from({length: 5}).map((_, i) => {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width={size} height={size} viewBox="0 0 100 100">
            <polygon points={points} fill={fill}/>
            {children}
        </svg>
    );
};
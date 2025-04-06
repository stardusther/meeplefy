// DiceShapes.jsx
export function getDiceShape(sides, color, size) {
    const stroke = 'rgba(0,0,0,0.2)';
    const strokeWidth = 2;

    switch (sides) {
        case 4:
            return (
                <polygon
                    points={`${size / 2},5 5,${size - 5} ${size - 5},${size - 5}`}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                />
            );
        case 6:
            return (
                <rect
                    x="5"
                    y="5"
                    width={size - 10}
                    height={size - 10}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    rx={10}
                />
            );
        case 8:
            return (
                <polygon
                    points={`${size / 2},5 ${size - 5},${size / 2} ${size / 2},${size - 5} 5,${size / 2}`}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                />
            );
        case 10:
            return (
                <polygon
                    points={`${size / 2},5 ${size - 10},${size * 0.4} ${size * 0.75},${size - 5} ${size * 0.25},${size - 5} 10,${size * 0.4}`}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                />
            );
        case 12:
            return (
                <polygon
                    points={generatePolygonPoints(12, size / 2 - 6, size / 2, size / 2)}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                />
            );
        case 20:
            return (
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={size / 2 - 6}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                />
            );
        default:
            return (
                <polygon
                    points={generatePolygonPoints(sides, size / 2 - 6, size / 2, size / 2)}
                    fill={color}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                />
            );
    }
}

// Helper para polígonos regulares (D12 y fallback)
function generatePolygonPoints(n, r, cx, cy) {
    const angle = (2 * Math.PI) / n;
    return Array.from({length: n}, (_, i) => {
        const x = cx + r * Math.sin(i * angle);
        const y = cy - r * Math.cos(i * angle);
        return `${x},${y}`;
    }).join(' ');
}

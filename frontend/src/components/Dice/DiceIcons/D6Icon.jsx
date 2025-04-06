export const D6Icon = ({size = 100, fill = '#2ecc71', children}) => (
    <svg width={size} height={size} viewBox="0 0 100 100">
        <rect x="10" y="10" width="80" height="80" fill={fill}/>
        <g dominantBaseline="middle" textAnchor="middle" transform="translate(0, 3)">{children}</g>
    </svg>
);
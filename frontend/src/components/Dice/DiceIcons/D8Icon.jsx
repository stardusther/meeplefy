export const D8Icon = ({size = 100, fill = '#3498db', children}) => (
    <svg width={size} height={size} viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill={fill}/>
        <g dominantBaseline="middle" textAnchor="middle" transform="translate(0, 2)">{children}</g>
    </svg>
);


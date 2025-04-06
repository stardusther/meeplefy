export const D4Icon = ({size = 100, fill = '#f39c12', children}) => (
    <svg width={size} height={size} viewBox="0 0 100 100">
        <polygon points="50,15 10,90 90,90" fill={fill}/>
        <g dominantBaseline="middle" textAnchor="middle" transform="translate(0, 15)">

            {children}
        </g>
    </svg>
);
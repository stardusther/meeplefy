export const D4Icon = ({size = 100, fill = '#f39c12', children}) => (
    <svg width={size} height={size} viewBox="0 0 100 100">
        <polygon points="50,10 10,90 90,90" fill={fill}/>
        <g transform="translate(0, 10)">
            {children}
        </g>
    </svg>
);
export const D8Icon = ({size = 100, fill = '#3498db', children}) => (
    <svg width={size} height={size} viewBox="0 0 100 100">
        <polygon points="50,5 95,50 50,95 5,50" fill={fill}/>
        {children}
    </svg>
);


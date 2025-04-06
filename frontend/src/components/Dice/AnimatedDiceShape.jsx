import {useEffect, useRef, useState} from 'react';
import {motion, useAnimation} from 'framer-motion';
import useSound from 'use-sound';
import diceSound from '../../sounds/dice-roll.mp3' // Asegúrate de tener un archivo .mp3 aquí

const AnimatedDiceShape = ({sides = 6, size = 100, color = '#3498db', rollingTrigger}) => {
    const [result, setResult] = useState(1);
    const [isRolling, setIsRolling] = useState(false);
    const controls = useAnimation();
    const intervalRef = useRef(null);
    const [play] = useSound(diceSound, {volume: 0.5});

    // Lanzar dado (puede venir por clic o por trigger externo)
    const rollDice = () => {
        if (isRolling) return;
        setIsRolling(true);
        play();
        controls.start({
            rotate: [0, -10, 10, -6, 6, -2, 2, 0],
            transition: {duration: 0.5},
        });

        intervalRef.current = setInterval(() => {
            setResult(Math.floor(Math.random() * sides) + 1);
        }, 50);

        setTimeout(() => {
            clearInterval(intervalRef.current);
            const final = Math.floor(Math.random() * sides) + 1;
            setResult(final);
            setIsRolling(false);
        }, 1000);
    };

    // Escucha trigger externo
    useEffect(() => {
        if (rollingTrigger) rollDice();
    }, [rollingTrigger]);

    // Generar forma SVG
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.45;

    const getPolygonPoints = (n, r, cx, cy) => {
        const angle = (2 * Math.PI) / n;
        return Array.from({length: n}, (_, i) => {
            const x = cx + r * Math.sin(i * angle);
            const y = cy - r * Math.cos(i * angle);
            return `${x},${y}`;
        }).join(' ');
    };

    return (
        <motion.svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            onClick={rollDice}
            animate={controls}
            whileHover={{scale: 1.05}}
            style={{cursor: 'pointer', userSelect: 'none'}}
        >
            <polygon points={getPolygonPoints(sides, radius, cx, cy)} fill={color}/>
            <text
                x={cx}
                y={cy + size * 0.1}
                textAnchor="middle"
                fontSize={size * 0.4}
                fill="white"
                fontWeight="bold"
                fontFamily="monospace"
            >
                {result}
            </text>
        </motion.svg>
    );
};

export default AnimatedDiceShape;

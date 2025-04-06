import {useEffect, useRef, useState} from 'react';
import AnimatedDiceShape from './AnimatedDiceShape';
import {D10Icon, D12Icon, D20Icon, D4Icon, D6Icon, D8Icon} from './DiceIcons';

const DICE_TYPES = [
    {sides: 4, color: '#f39c12', Icon: D4Icon, scale: 1},
    {sides: 6, color: '#2ecc71', Icon: D6Icon, scale: 1},
    {sides: 8, color: '#3498db', Icon: D8Icon, scale: 1},
    {sides: 10, color: '#9b59b6', Icon: D10Icon, scale: 1},
    {sides: 12, color: '#1abc9c', Icon: D12Icon, scale: 1},
    {sides: 20, color: '#e74c3c', Icon: D20Icon, scale: 1},
];

export default function DiceSelector() {
    const [diceCounts, setDiceCounts] = useState({});
    const [rollTrigger, setRollTrigger] = useState(0);
    const [initializing, setInitializing] = useState(true);
    const hasInteracted = useRef(false);

    const addDie = (sides) => {
        setDiceCounts((prev) => ({...prev, [sides]: (prev[sides] || 0) + 1}));
        hasInteracted.current = true;
    };

    const removeDie = (sides) => {
        setDiceCounts((prev) => {
            const current = prev[sides] || 0;
            if (current <= 1) {
                const {[sides]: _, ...rest} = prev;
                return rest;
            }
            return {...prev, [sides]: current - 1};
        });
        hasInteracted.current = true;
    };

    const clearAll = () => {
        setDiceCounts({});
    };

    const handleRollAll = () => {
        setRollTrigger((prev) => prev + 1);
    };

    useEffect(() => {
        if (!initializing && !hasInteracted.current) {
            setRollTrigger(0);
        }
        setInitializing(false);
    }, [diceCounts]);

    return (
        <div style={{padding: '2rem', maxWidth: 900, margin: '0 auto'}}>
            <h2 style={{textAlign: 'center', marginBottom: '1rem'}}>
                Selecciona los dados a lanzar
            </h2>
            <p style={{
                textAlign: 'center',
                fontSize: '0.85rem',
                marginBottom: '1.5rem',
                color: '#666'
            }}>
                Haz clic derecho para eliminar la selección
            </p>

            <div
                style={{
                    display: 'flex',
                    gap: '1.5rem',
                    justifyContent: 'center',
                    marginBottom: '2rem',
                    flexWrap: 'wrap',
                }}
            >
                {DICE_TYPES.map(({sides, color, Icon, scale}) => (
                    <div
                        key={sides}
                        onClick={() => addDie(sides)}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            removeDie(sides);
                        }}
                        style={{
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'transform 0.2s',
                            transform: `scale(${scale})`,
                        }}
                        onMouseDown={(e) => (e.currentTarget.style.transform = `scale(${scale * 1.1})`)}
                        onMouseUp={(e) => (e.currentTarget.style.transform = `scale(${scale})`)}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = `scale(${scale})`)}
                    >
                        <Icon size={60} fill={color}>
                            <text
                                x="50%"
                                y="50%"
                                fontSize="25"
                                fill="white"
                                fontWeight="bold"
                            >
                                {sides}
                            </text>
                        </Icon>
                        {diceCounts[sides] > 0 && (
                            <div
                                style={{
                                    position: 'absolute',
                                    top: '-10px',
                                    right: '-10px',
                                    background: '#333',
                                    color: 'white',
                                    borderRadius: '50%',
                                    padding: '4px 8px',
                                    fontSize: '0.8rem',
                                }}
                            >
                                x{diceCounts[sides]}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={{textAlign: 'center', marginBottom: '2rem'}}>
                <button
                    onClick={handleRollAll}
                    style={{
                        padding: '0.6rem 1.4rem',
                        backgroundColor: '#6c5ce7',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                        marginRight: '1rem',
                    }}
                >
                    Lanzar todos 🎲
                </button>
                <button
                    onClick={clearAll}
                    style={{
                        padding: '0.6rem 1.4rem',
                        backgroundColor: '#9f2223',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                    }}
                >
                    Borrar todos ❌
                </button>
            </div>

            <div
                style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    boxShadow: '0 0 8px rgba(0,0,0,0.1)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    justifyContent: 'center',
                }}
            >
                {Object.entries(diceCounts).flatMap(([sides, count], groupIndex) => {
                    const {color} = DICE_TYPES.find((d) => d.sides === parseInt(sides)) || {};
                    return Array.from({length: count}).map((_, i) => (
                        <AnimatedDiceShape
                            key={`${sides}-${i}`}
                            sides={parseInt(sides)}
                            color={color}
                            rollingTrigger={rollTrigger}
                            shouldPlaySound={i === 0 && groupIndex === 0}
                        />
                    ));
                })}
            </div>
        </div>
    );
}

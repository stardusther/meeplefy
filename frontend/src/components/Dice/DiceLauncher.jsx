import {useState} from 'react';
import AnimatedDiceShape from './AnimatedDiceShape';

const diceOptions = [
    {label: 'D4', sides: 4, color: '#f39c12'},
    {label: 'D6', sides: 6, color: '#2ecc71'},
    {label: 'D8', sides: 8, color: '#3498db'},
    {label: 'D10', sides: 10, color: '#9b59b6'},
    {label: 'D12', sides: 12, color: '#1abc9c'},
    {label: 'D20', sides: 20, color: '#e74c3c'},
];

const DiceLauncher = () => {
    const [selected, setSelected] = useState(diceOptions[0]);
    const [count, setCount] = useState(1);
    const [rolling, setRolling] = useState(false);

    const diceArray = Array.from({length: count});

    return (
        <div style={{padding: '2rem'}}>
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '1.5rem',
                alignItems: 'center'
            }}>
                <label>
                    Tipo de dado:&nbsp;
                    <select
                        value={selected.sides}
                        onChange={(e) =>
                            setSelected(diceOptions.find(opt => opt.sides === parseInt(e.target.value)))
                        }
                    >
                        {diceOptions.map(opt => (
                            <option key={opt.sides} value={opt.sides}>{opt.label}</option>
                        ))}
                    </select>
                </label>

                <label>
                    Cantidad:&nbsp;
                    <input
                        type="number"
                        min="1"
                        max="20"
                        value={count}
                        onChange={(e) => setCount(Math.max(1, parseInt(e.target.value || '1')))}
                        style={{width: '60px'}}
                    />
                </label>

                <button onClick={() => setRolling(prev => !prev)}>
                    Lanzar todos 🎲
                </button>
            </div>

            <div style={{display: 'flex', flexWrap: 'wrap', gap: '1rem'}}>
                {diceArray.map((_, i) => (
                    <AnimatedDiceShape
                        key={i}
                        sides={selected.sides}
                        color={selected.color}
                        rollingTrigger={rolling}
                    />
                ))}
            </div>
        </div>
    );
};

export default DiceLauncher;

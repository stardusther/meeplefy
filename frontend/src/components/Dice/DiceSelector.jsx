import {useState} from 'react';
import {Box, Button, Typography} from '@mui/material';
import AnimatedDiceShape from './AnimatedDiceShape';
import {D10Icon, D12Icon, D20Icon, D4Icon, D6Icon, D8Icon} from './DiceIcons';
import DashboardCard from '../../common/DashboardCard.jsx';
import {colors} from '../../themes/theme.js';

const DICE_TYPES = [
    {sides: 4, Icon: D4Icon},
    {sides: 6, Icon: D6Icon},
    {sides: 8, Icon: D8Icon},
    {sides: 10, Icon: D10Icon},
    {sides: 12, Icon: D12Icon},
    {sides: 20, Icon: D20Icon},
];

// Pick dice with a click (right click removes one), then roll them all.
export default function DiceSelector() {
    const [diceCounts, setDiceCounts] = useState({});
    const [rollTrigger, setRollTrigger] = useState(0);
    const [results, setResults] = useState({});

    const changeDie = (sides, delta) => {
        setDiceCounts((prev) => {
            const next = Math.max(0, (prev[sides] || 0) + delta);
            const {[sides]: _, ...rest} = prev;
            return next ? {...rest, [sides]: next} : rest;
        });
    };

    const clearAll = () => {
        setDiceCounts({});
        setResults({});
    };

    const dice = DICE_TYPES.flatMap(({sides}) =>
        Array.from({length: diceCounts[sides] || 0}, (_, i) => ({sides, key: `${sides}-${i}`})));
    const rolled = dice.filter((d) => results[d.key] !== undefined);
    const total = rolled.reduce((sum, d) => sum + results[d.key], 0);

    return (
        <DashboardCard title="Dados" sx={{height: '100%'}}>
            <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1}}>
                {DICE_TYPES.map(({sides, Icon}) => (
                    <Box
                        key={sides}
                        role="button"
                        aria-label={`Añadir un dado de ${sides} caras`}
                        title="Clic para añadir, clic derecho para quitar"
                        onClick={() => changeDie(sides, 1)}
                        onContextMenu={(e) => { e.preventDefault(); changeDie(sides, -1); }}
                        sx={{
                            position: 'relative',
                            cursor: 'pointer',
                            userSelect: 'none',
                            transition: 'transform .15s',
                            '&:hover': {transform: 'translateY(-2px)'},
                            '&:active': {transform: 'scale(.95)'},
                            '& svg': {width: '100%', height: 'auto', display: 'block'},
                        }}
                    >
                        <Icon size={100} fill={colors.dice[sides]}>
                            <text x="50%" y="50%" fontSize="30" fill="white" fontWeight="800">{sides}</text>
                        </Icon>
                        {diceCounts[sides] > 0 && (
                            <Box sx={{position: 'absolute', top: -6, right: -4, backgroundColor: colors.navy, color: '#fff',
                                fontSize: 11, fontWeight: 600, borderRadius: 99, px: 0.75, lineHeight: '18px'}}>
                                ×{diceCounts[sides]}
                            </Box>
                        )}
                    </Box>
                ))}
            </Box>

            <Box sx={{mt: 1.75, minHeight: 64, backgroundColor: colors.surface, borderRadius: '12px', p: 1.25,
                display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center'}}>
                {dice.length === 0 ? (
                    <Typography sx={{color: colors.muted, fontSize: 13, px: 0.5}}>
                        Elige dados arriba. Clic derecho para quitar uno.
                    </Typography>
                ) : (
                    <>
                        {dice.map(({sides, key}, i) => (
                            <AnimatedDiceShape
                                key={key}
                                sides={sides}
                                size={48}
                                color={colors.dice[sides]}
                                rollingTrigger={rollTrigger}
                                shouldPlaySound={i === 0}
                                onFinalResult={(v) => setResults((r) => ({...r, [key]: v}))}
                            />
                        ))}
                        {rolled.length > 0 && (
                            <Typography sx={{ml: 'auto', fontWeight: 700, whiteSpace: 'nowrap', px: 0.5}}>Total {total}</Typography>
                        )}
                    </>
                )}
            </Box>

            <Box sx={{display: 'flex', gap: 1, mt: 1.5}}>
                <Button variant="contained" disabled={dice.length === 0} onClick={() => setRollTrigger((t) => t + 1)}>Lanzar</Button>
                <Button onClick={clearAll} disabled={dice.length === 0}
                        sx={{backgroundColor: colors.surfaceAlt, color: colors.ink, '&:hover': {backgroundColor: '#e2eaf2'}}}>
                    Borrar
                </Button>
            </Box>
        </DashboardCard>
    );
}

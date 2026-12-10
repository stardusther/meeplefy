import {useEffect, useRef, useState} from 'react';
import {motion, useAnimation} from 'framer-motion';
import useSound from 'use-sound';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import diceSound from '../../sounds/dice-roll.mp3';

import {D10Icon, D12Icon, D20Icon, D4Icon, D6Icon, D8Icon,} from './DiceIcons';

const iconMap = {
  4: D4Icon,
  6: D6Icon,
  8: D8Icon,
  10: D10Icon,
  12: D12Icon,
  20: D20Icon,
};

const AnimatedDiceShape = ({
                             sides = 6,
                             size = 100,
                             color = '#3498db',
                             rollingTrigger,
                             onFinalResult,
                             shouldPlaySound = false,
                           }) => {
  const [result, setResult] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [showStars, setShowStars] = useState(false);
  const controls = useAnimation();
  const intervalRef = useRef(null);
  const [play] = useSound(diceSound, {volume: 0.1});

  const rollDice = (playSound = false) => {
    if (isRolling) return;
    setIsRolling(true);
    if (playSound) play();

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
      if (onFinalResult) onFinalResult(final);
      setIsRolling(false);

      if (final === sides) {
        setShowStars(true);
        setTimeout(() => setShowStars(false), 1000);
      }
    }, 1000);
  };

  const hasMounted = useRef(false);
  const initialTrigger = useRef(rollingTrigger); // ← guardamos trigger inicial

  useEffect(() => {
    if (hasMounted.current) {
      if (rollingTrigger !== initialTrigger.current) {
        rollDice(shouldPlaySound);
      }
    } else {
      hasMounted.current = true;
      setResult(sides); // número inicial fijo (máximo valor)
    }
  }, [rollingTrigger]);


  const DiceIcon = iconMap[sides] || D6Icon;

  return (
      <motion.div
          onClick={() => rollDice(true)}
          animate={isRolling ? controls : {rotate: 0}}
          whileHover={{scale: 1.05}}
          style={{
            width: size,
            height: size,
            cursor: 'pointer',
            userSelect: 'none',
            position: 'relative',
          }}
      >
        <DiceIcon size={size} fill={color} preserveAspectRatio="xMidYMid meet">
          <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={size < 80 ? 36 : 30}
              fontWeight="800"
              fill="white"

          >
            {result}
          </text>
        </DiceIcon>

        {showStars && (
            <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                }}
            >
              <motion.div
                  initial={{scale: 0, opacity: 1}}
                  animate={{scale: 1.5, opacity: 0}}
                  transition={{duration: 0.8}}
                  style={{
                    fontSize: size * 0.5,
                    color: 'gold',
                    filter: 'drop-shadow(0 0 4px gold)',
                  }}
              >
                <AutoAwesomeIcon sx={{fontSize: size * 0.5, color: 'gold'}}/>
              </motion.div>
            </div>
        )}
      </motion.div>
  );
};

export default AnimatedDiceShape;

import {useEffect, useRef, useState} from 'react';
import {motion, useAnimation} from 'framer-motion';
import useSound from 'use-sound';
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
                           }) => {
  const [result, setResult] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const controls = useAnimation();
  const intervalRef = useRef(null);
  const [play] = useSound(diceSound, {volume: 0.5});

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
      if (onFinalResult) onFinalResult(final);
      setIsRolling(false);
    }, 1000);
  };

  useEffect(() => {
    if (rollingTrigger != null) rollDice();
  }, [rollingTrigger]);

  const DiceIcon = iconMap[sides] || D6Icon;

  return (
      <motion.div
          onClick={rollDice}
          animate={controls}
          whileHover={{scale: 1.05}}
          style={{
            width: size,
            height: size,
            cursor: 'pointer',
            userSelect: 'none',
          }}
      >
        <DiceIcon size={size} fill={color}>
          <text
              x="50"
              y="60"
              textAnchor="middle"
              fontSize={size * 0.4}
              fill="white"
              fontWeight="bold"
              fontFamily="monospace"
          >
            {result}
          </text>
        </DiceIcon>
      </motion.div>
  );
};

export default AnimatedDiceShape;

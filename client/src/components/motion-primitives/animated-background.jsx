'use client';
import { AnimatePresence, motion } from 'motion/react';
import {
  Children,
  cloneElement,
  useEffect,
  useState,
  useId,
} from 'react';

export function AnimatedBackground({
  children,
  defaultValue,
  onValueChange,
  className = '',
  style = {},
  transition,
  enableHover = false,
}) {
  const [activeId, setActiveId] = useState(null);
  const uniqueId = useId();

  const handleSetActiveId = (id) => {
    setActiveId(id);
    if (onValueChange) {
      onValueChange(id);
    }
  };

  useEffect(() => {
    if (defaultValue !== undefined) {
      setActiveId(defaultValue);
    }
  }, [defaultValue]);

  return Children.map(children, (child, index) => {
    const id = child.props['data-id'];

    const interactionProps = enableHover
      ? {
          onMouseEnter: () => handleSetActiveId(id),
          onMouseLeave: () => handleSetActiveId(null),
        }
      : {
          onClick: () => handleSetActiveId(id),
        };

    return cloneElement(
      child,
      {
        key: index,
        className: `relative inline-flex ${child.props.className || ''}`.trim(),
        style: {
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          padding: '8px 16px',
          ...child.props.style,
        },
        'data-checked': activeId === id ? 'true' : 'false',
        ...interactionProps,
      },
      <>
        <AnimatePresence initial={false}>
          {activeId === id && (
            <motion.div
              layoutId={`background-${uniqueId}`}
              className={`absolute inset-0 ${className}`.trim()}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '999px',
                backgroundColor: 'rgba(255, 107, 44, 0.18)',
                border: '1px solid rgba(255, 107, 44, 0.45)',
                ...style,
              }}
              transition={transition}
              initial={{ opacity: defaultValue ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
        <div style={{ position: 'relative', zIndex: 10 }}>
          {child.props.children}
        </div>
      </>
    );
  });
}

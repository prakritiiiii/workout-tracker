import { useEffect, useRef, useState } from "react";
import { motion, useSpring, useTransform } from "motion/react";

export function Spotlight({
  className = "",
  size = 200,
  springOptions = { bounce: 0 },
}) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [parent, setParent] = useState(null);

  const mouseX = useSpring(0, springOptions);
  const mouseY = useSpring(0, springOptions);

  const left = useTransform(mouseX, (x) => `${x - size / 2}px`);
  const top = useTransform(mouseY, (y) => `${y - size / 2}px`);

  // the spotlight lives inside its parent, so find that parent first
  useEffect(() => {
    const parentElement = ref.current?.parentElement;
    if (!parentElement) return;

    parentElement.style.position = "relative";
    parentElement.style.overflow = "hidden";
    setParent(parentElement);
  }, []);

  useEffect(() => {
    if (!parent) return;

    const handleMove = (event) => {
      const rect = parent.getBoundingClientRect();
      mouseX.set(event.clientX - rect.left);
      mouseY.set(event.clientY - rect.top);
    };
    const handleEnter = () => setHovered(true);
    const handleLeave = () => setHovered(false);

    parent.addEventListener("mousemove", handleMove);
    parent.addEventListener("mouseenter", handleEnter);
    parent.addEventListener("mouseleave", handleLeave);

    return () => {
      parent.removeEventListener("mousemove", handleMove);
      parent.removeEventListener("mouseenter", handleEnter);
      parent.removeEventListener("mouseleave", handleLeave);
    };
  }, [parent, mouseX, mouseY]);

  return (
    <motion.div
      ref={ref}
      className={`spotlight ${hovered ? "spotlight-on" : ""} ${className}`}
      style={{ width: size, height: size, left, top }}
    />
  );
}
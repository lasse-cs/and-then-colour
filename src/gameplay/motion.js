const jumpDuration = 0.4;
const FOOT_SPACING = 6.7;
const STRIDE = { horizontal: 39, vertical: 24 };
// One unit of phase is a step. The front foot stays on the same patch of paper
// as the body passes over it. The other foot rolls off the toe and comes through.
/** @param {number} dx @param {number} dy */
const stepLength = (dx, dy) => 1 / Math.hypot(dx / STRIDE.horizontal, dy / STRIDE.vertical);

export { jumpDuration, stepLength, FOOT_SPACING };

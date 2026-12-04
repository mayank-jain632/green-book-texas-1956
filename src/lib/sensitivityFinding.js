export function sensitivityFinding(routeName, gaps) {
  const miles = gaps.map((gap) => gap === null ? null : Math.round(gap));
  if (miles.some((gap) => gap === null)) return `For ${routeName}, some distances have too few listings to measure a gap.`;
  if (miles.every((gap) => gap === miles[0])) {
    return `For ${routeName}, the longest gap stays ${miles[0]} miles at every distance tested.`;
  }
  if (miles[0] === miles[2]) {
    return `For ${routeName}, the gap is ${miles[0]} miles at 5 and 25 miles, and ${miles[1]} miles at 10 miles.`;
  }
  const change = Math.abs(miles[2] - miles[0]);
  const direction = miles[2] < miles[0] ? 'shrinks' : 'grows';
  return `For ${routeName}, the longest gap ${direction} by ${change} miles from 5 to 25 miles (${miles[0]} to ${miles[2]} miles).`;
}

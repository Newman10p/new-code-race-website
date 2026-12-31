// Illustration regions in the supplied 1672 x 941 artwork. All type, controls,
// progress, and navigation are rendered separately using the current app data.
const sprites = {
  world: [740, 87, 665, 233],
  trophy: [32, 666, 170, 82],
  avatar: [1471, 18, 47, 47],
  points: [291, 357, 63, 63],
  solved: [594, 355, 56, 57],
  medal: [906, 355, 57, 57],
  streak: [1201, 356, 56, 56],
  event: [942, 526, 96, 86],
  code: [948, 641, 85, 59],
  robot: [290, 799, 115, 96],
  gold: [846, 785, 68, 68],
  silver: [965, 785, 68, 68],
  violet: [1086, 785, 68, 68],
  gift: [1243, 746, 192, 163],
} as const;

export default function Artwork({ name }: { name: keyof typeof sprites }) {
  const [x, y, width, height] = sprites[name];
  return <span className={'cq-art art-' + name} aria-hidden="true" style={{aspectRatio: width / height}}>
    <img alt="" src="./images/quest-atlas.png" draggable={false} style={{
      width: 1672 / width * 100 + '%',
      left: -x / width * 100 + '%',
      top: -y / height * 100 + '%',
    }}/>
  </span>;
}
